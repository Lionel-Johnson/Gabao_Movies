-- =====================================================================
-- Gabao Movies — base de données Supabase
-- Développé par Lionel Concept
--
-- Utilisation : Supabase › SQL Editor › New query › coller ce fichier › Run.
-- Ensuite : Authentication › Providers › Email : désactiver « Confirm email »
-- (l'application crée les comptes avec une adresse technique 074xxxxxx@gabaomovies.app).
--
-- Principe : chaque table garde l'objet de l'application dans une colonne JSON « data ».
-- La confidentialité est garantie par les règles RLS ci-dessous :
--   • profiles  : profil PUBLIC (nom public, type, ville, photo, bio) — lisible par tous
--   • contacts  : coordonnées PRIVÉES — lisibles par le membre lui-même et les administrateurs seulement
--   • payments, service_requests : le membre concerné + les administrateurs
-- Le bouton « Admin » du site et le back-office (admin.html) ne s'ouvrent que pour un compte présent dans « admins ».
-- Les tables du site vitrine (movies, channels, talents, news, radios, site_visits) ne sont pas touchées par ce fichier.
-- =====================================================================

-- Administrateurs du back-office
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_primary boolean not null default false,   -- administrateur principal : intouchable par les autres administrateurs
  created_at timestamptz not null default now()
);
create unique index if not exists admins_one_primary_idx on public.admins ((true)) where is_primary;
alter table public.admins enable row level security;
drop policy if exists admins_read_self on public.admins;
create policy admins_read_self on public.admins for select
  using (user_id = (select auth.uid()) or (select public.is_admin()));
-- Seuls les administrateurs gèrent les administrateurs (type « Admin » de la fiche membre) ; personne ne peut se retirer soi-même
drop policy if exists admins_add on public.admins;
create policy admins_add on public.admins for insert to authenticated with check ((select public.is_admin()) and is_primary = false);
drop policy if exists admins_remove on public.admins;
create policy admins_remove on public.admins for delete to authenticated
  using ((select public.is_admin()) and user_id <> (select auth.uid()) and not is_primary);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

-- Mise à jour automatique de updated_at
create or replace function public.gm_touch() returns trigger
language plpgsql set search_path = '' as
$$ begin new.updated_at = now(); return new; end $$;

-- Gabarit commun : id texte, propriétaire, données JSON, dates
do $$
declare t text;
begin
  foreach t in array array['profiles','contacts','videos','payments','service_requests','chat_messages','partner_requests','settings']
  loop
    execute format('create table if not exists public.%I (
      id text primary key,
      owner uuid default auth.uid() references auth.users(id) on delete set null,
      data jsonb not null default ''{}''::jsonb,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now())', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create index if not exists %I on public.%I (owner)', t || '_owner_idx', t);
    execute format('create index if not exists %I on public.%I (created_at desc)', t || '_created_idx', t);
    execute format('drop trigger if exists gm_touch on public.%I', t);
    execute format('create trigger gm_touch before update on public.%I for each row execute function public.gm_touch()', t);
  end loop;
end $$;

-- Un membre ne peut pas modifier lui-même les champs réservés à l'administration (blocked, paid)
create or replace function public.gm_guard_profile() returns trigger
language plpgsql set search_path = '' as
$$ begin
  -- L'administrateur principal ne peut être ni bloqué ni modifié (type, activation) par un autre administrateur
  if tg_op = 'UPDATE' and exists (select 1 from public.admins a where a.is_primary and a.user_id::text = old.id) then
    new.data = jsonb_set(new.data, '{blocked}', 'false'::jsonb);
    if auth.uid() is distinct from old.owner then
      new.data = jsonb_set(new.data, '{paid}', coalesce(old.data->'paid', 'true'::jsonb));
      new.data = jsonb_set(new.data, '{role}', coalesce(old.data->'role', '"admin"'::jsonb));
    end if;
    return new;
  end if;
  if not public.is_admin() then
    if tg_op = 'UPDATE' then
      new.data = jsonb_set(new.data, '{blocked}', coalesce(old.data->'blocked', 'false'::jsonb));
      new.data = jsonb_set(new.data, '{paid}', coalesce(old.data->'paid', 'false'::jsonb));
      if new.data->>'role' = 'admin' and coalesce(old.data->>'role','') <> 'admin' then
        new.data = jsonb_set(new.data, '{role}', to_jsonb(coalesce(nullif(old.data->>'role','admin'),'viewer')));
      end if;
    else
      new.data = jsonb_set(new.data, '{blocked}', 'false'::jsonb);
      if new.data->>'role' = 'admin' then
        new.data = jsonb_set(new.data, '{role}', '"viewer"'::jsonb);
      end if;
      if coalesce(new.data->>'role','viewer') <> 'viewer' then
        new.data = jsonb_set(new.data, '{paid}', 'false'::jsonb);
      end if;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists gm_guard_profile on public.profiles;
create trigger gm_guard_profile before insert or update on public.profiles for each row execute function public.gm_guard_profile();

-- Une vidéo ne passe « en ligne » que par l'administration (après paiement des frais)
create or replace function public.gm_guard_video() returns trigger
language plpgsql set search_path = '' as
$$ begin
  if not public.is_admin() and coalesce(new.data->>'status','') in ('publie','attente') then
    if tg_op = 'INSERT' or coalesce(old.data->>'status','') <> coalesce(new.data->>'status','') then
      new.data = jsonb_set(new.data, '{status}', '"verif"'::jsonb);
    end if;
  end if;
  return new;
end $$;
drop trigger if exists gm_guard_video on public.videos;
create trigger gm_guard_video before insert or update on public.videos for each row execute function public.gm_guard_video();

-- ---------- Règles d'accès (RLS) ----------
-- profiles : public en lecture, chacun modifie le sien
drop policy if exists p_sel on public.profiles; create policy p_sel on public.profiles for select using (true);
drop policy if exists p_ins on public.profiles; create policy p_ins on public.profiles for insert with check (owner = (select auth.uid()));
drop policy if exists p_upd on public.profiles; create policy p_upd on public.profiles for update using (owner = (select auth.uid()) or (select public.is_admin()));
drop policy if exists p_del on public.profiles; create policy p_del on public.profiles for delete using ((select public.is_admin()) and not exists (select 1 from public.admins a where a.is_primary and a.user_id::text = profiles.id));

-- contacts : PRIVÉ (le membre + l'administration)
drop policy if exists c_sel on public.contacts; create policy c_sel on public.contacts for select using (owner = (select auth.uid()) or (select public.is_admin()));
drop policy if exists c_ins on public.contacts; create policy c_ins on public.contacts for insert with check (owner = (select auth.uid()));
drop policy if exists c_upd on public.contacts; create policy c_upd on public.contacts for update using (owner = (select auth.uid()) or (select public.is_admin()));
drop policy if exists c_del on public.contacts; create policy c_del on public.contacts for delete using ((select public.is_admin()) and not exists (select 1 from public.admins a where a.is_primary and a.user_id::text = contacts.id));

-- videos : les vidéos en ligne sont publiques ; le créateur et l'administration voient tout
drop policy if exists v_sel on public.videos; create policy v_sel on public.videos for select using (data->>'status' = 'publie' or owner = (select auth.uid()) or (select public.is_admin()));
drop policy if exists v_ins on public.videos; create policy v_ins on public.videos for insert with check (owner = (select auth.uid()));
drop policy if exists v_upd on public.videos; create policy v_upd on public.videos for update using (owner = (select auth.uid()) or (select public.is_admin()));
drop policy if exists v_del on public.videos; create policy v_del on public.videos for delete using (owner = (select auth.uid()) or (select public.is_admin()));

-- payments : le payeur crée (statut « pending »), seule l'administration valide
drop policy if exists pay_sel on public.payments; create policy pay_sel on public.payments for select using (owner = (select auth.uid()) or (select public.is_admin()));
drop policy if exists pay_ins on public.payments; create policy pay_ins on public.payments for insert with check (owner = (select auth.uid()) and data->>'status' = 'pending');
drop policy if exists pay_upd on public.payments; create policy pay_upd on public.payments for update using ((select public.is_admin()));

-- service_requests : le client et l'administration
drop policy if exists s_sel on public.service_requests; create policy s_sel on public.service_requests for select using (owner = (select auth.uid()) or (select public.is_admin()));
drop policy if exists s_ins on public.service_requests; create policy s_ins on public.service_requests for insert with check (owner = (select auth.uid()));
drop policy if exists s_upd on public.service_requests; create policy s_upd on public.service_requests for update using (owner = (select auth.uid()) or (select public.is_admin()));

-- chat : membres connectés ; messages privés (« dm: ») seulement pour les 2 participants et l'administration
drop policy if exists m_sel on public.chat_messages; create policy m_sel on public.chat_messages for select using (
  (select auth.uid()) is not null and (not (data->>'room' like 'dm:%') or data->>'room' like '%' || (select auth.uid())::text || '%' or (select public.is_admin())));
drop policy if exists m_ins on public.chat_messages; create policy m_ins on public.chat_messages for insert with check (owner = (select auth.uid()));
drop policy if exists m_del on public.chat_messages; create policy m_del on public.chat_messages for delete using (owner = (select auth.uid()) or (select public.is_admin()));

-- partner_requests : formulaire public (tout le monde peut écrire), seule l'administration lit
drop policy if exists pr_ins on public.partner_requests; create policy pr_ins on public.partner_requests for insert with check (owner is null or owner = (select auth.uid()));
drop policy if exists pr_sel on public.partner_requests; create policy pr_sel on public.partner_requests for select using ((select public.is_admin()));
drop policy if exists pr_upd on public.partner_requests; create policy pr_upd on public.partner_requests for update using ((select public.is_admin()));

-- settings : lecture publique, écriture administration
drop policy if exists st_sel on public.settings; create policy st_sel on public.settings for select using (true);
drop policy if exists st_ins on public.settings; create policy st_ins on public.settings for insert with check ((select public.is_admin()));
drop policy if exists st_upd on public.settings; create policy st_upd on public.settings for update using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists st_del on public.settings; create policy st_del on public.settings for delete using ((select public.is_admin()));

-- ---------- Temps réel (chat et back-office) ----------
do $$
declare t text;
begin
  foreach t in array array['chat_messages','payments','service_requests','profiles','videos','contacts','partner_requests']
  loop
    begin execute format('alter publication supabase_realtime add table public.%I', t);
    exception when others then null; end;
  end loop;
end $$;

-- ---------- Stockage des fichiers (buckets publics : lecture par adresse, sans droit de lister) ----------
insert into storage.buckets (id, name, public, allowed_mime_types) values
  ('videos','videos',true,array['video/*']),
  ('posters','posters',true,array['image/*']),
  ('avatars','avatars',true,array['image/*']),
  ('logos','logos',true,array['image/*'])
on conflict (id) do nothing;
drop policy if exists "gm envoi membres" on storage.objects;
create policy "gm envoi membres" on storage.objects for insert to authenticated
  with check (bucket_id in ('videos','posters','avatars','logos'));
drop policy if exists "gm suppression proprietaire" on storage.objects;
create policy "gm suppression proprietaire" on storage.objects for delete to authenticated
  using (bucket_id in ('videos','posters','avatars','logos') and (owner_id = (select auth.uid())::text or (select public.is_admin())));

-- ---------- Droits d'accès API (ce projet n'en accorde pas automatiquement ; RLS filtre ensuite les lignes) ----------
grant select, insert, delete on public.admins to authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.contacts to authenticated;
grant select on public.videos to anon, authenticated;
grant insert, update, delete on public.videos to authenticated;
grant select, insert, update on public.payments to authenticated;
grant select, insert, update on public.service_requests to authenticated;
grant select, insert, delete on public.chat_messages to authenticated;
grant select, insert, update on public.partner_requests to anon, authenticated;
grant select on public.settings to anon, authenticated;
grant insert, update, delete on public.settings to authenticated;

-- =====================================================================
-- DERNIÈRE ÉTAPE : devenir administrateur
-- 1. Inscrivez-vous sur le site avec votre numéro (ex. 074 12 98 12).
-- 2. Exécutez la ligne suivante (le numéro sans espaces) :
--    insert into public.admins (user_id, is_primary) select id, true from auth.users where email = '074129812@gabaomovies.app';
--    (is_primary = true : administrateur principal, protégé contre tout autre administrateur ; un seul est possible.)
-- 3. Rechargez le site : le bouton « Admin » apparaît dans l'en-tête et ouvre le back-office.
-- =====================================================================
