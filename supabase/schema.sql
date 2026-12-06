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
-- =====================================================================

-- Administrateurs du back-office (ajoutez votre identifiant après votre première inscription, voir en bas)
create table if not exists public.admins (
  uid uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);
alter table public.admins enable row level security;
drop policy if exists "admin lit admins" on public.admins;
create policy "admin lit admins" on public.admins for select using (uid = auth.uid());

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.admins where uid = auth.uid()) $$;

-- Gabarit commun : id texte, propriétaire, données JSON, date
do $$
declare t text;
begin
  foreach t in array array['profiles','contacts','videos','payments','service_requests','radios','chat_messages','partner_requests','settings']
  loop
    execute format('create table if not exists public.%I (
      id text primary key,
      owner uuid default auth.uid() references auth.users(id) on delete set null,
      data jsonb not null default ''{}''::jsonb,
      created_at timestamptz default now(),
      updated_at timestamptz default now())', t);
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Mise à jour automatique de updated_at
create or replace function public.touch() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;
do $$
declare t text;
begin
  foreach t in array array['profiles','contacts','videos','payments','service_requests','radios','chat_messages','partner_requests','settings']
  loop
    execute format('drop trigger if exists touch_%1$s on public.%1$I', t);
    execute format('create trigger touch_%1$s before update on public.%1$I for each row execute function public.touch()', t);
  end loop;
end $$;

-- Un membre ne peut pas modifier lui-même les champs réservés à l'administration
create or replace function public.guard_profile() returns trigger language plpgsql as
$$ begin
  if not public.is_admin() then
    new.data = jsonb_set(new.data, '{blocked}', coalesce(old.data->'blocked', 'false'::jsonb));
    if tg_op = 'UPDATE' then
      new.data = jsonb_set(new.data, '{paid}', coalesce(old.data->'paid', 'false'::jsonb));
    elsif coalesce(new.data->>'role','viewer') <> 'viewer' then
      new.data = jsonb_set(new.data, '{paid}', 'false'::jsonb);
    end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_profile on public.profiles;
create trigger guard_profile before insert or update on public.profiles for each row execute function public.guard_profile();

-- Une vidéo ne passe « en ligne » que par l'administration (après paiement des frais)
create or replace function public.guard_video() returns trigger language plpgsql as
$$ begin
  if not public.is_admin() and coalesce(new.data->>'status','') in ('publie','attente')
     and (tg_op = 'INSERT' or coalesce(old.data->>'status','') <> coalesce(new.data->>'status','')) then
    new.data = jsonb_set(new.data, '{status}', '"verif"'::jsonb);
  end if;
  return new;
end $$;
drop trigger if exists guard_video on public.videos;
create trigger guard_video before insert or update on public.videos for each row execute function public.guard_video();

-- ---------- Règles d'accès (RLS) ----------
-- profiles : public en lecture, chacun modifie le sien
drop policy if exists p_sel on public.profiles; create policy p_sel on public.profiles for select using (true);
drop policy if exists p_ins on public.profiles; create policy p_ins on public.profiles for insert with check (owner = auth.uid());
drop policy if exists p_upd on public.profiles; create policy p_upd on public.profiles for update using (owner = auth.uid() or public.is_admin());
drop policy if exists p_del on public.profiles; create policy p_del on public.profiles for delete using (public.is_admin());

-- contacts : PRIVÉ (le membre + l'administration)
drop policy if exists c_sel on public.contacts; create policy c_sel on public.contacts for select using (owner = auth.uid() or public.is_admin());
drop policy if exists c_ins on public.contacts; create policy c_ins on public.contacts for insert with check (owner = auth.uid());
drop policy if exists c_upd on public.contacts; create policy c_upd on public.contacts for update using (owner = auth.uid() or public.is_admin());
drop policy if exists c_del on public.contacts; create policy c_del on public.contacts for delete using (public.is_admin());

-- videos : les vidéos en ligne sont publiques ; le créateur et l'administration voient tout
drop policy if exists v_sel on public.videos; create policy v_sel on public.videos for select using (data->>'status' = 'publie' or owner = auth.uid() or public.is_admin());
drop policy if exists v_ins on public.videos; create policy v_ins on public.videos for insert with check (owner = auth.uid());
drop policy if exists v_upd on public.videos; create policy v_upd on public.videos for update using (owner = auth.uid() or public.is_admin());
drop policy if exists v_del on public.videos; create policy v_del on public.videos for delete using (owner = auth.uid() or public.is_admin());

-- payments : le payeur crée (statut « pending » ou simulation), seule l'administration valide
drop policy if exists pay_sel on public.payments; create policy pay_sel on public.payments for select using (owner = auth.uid() or public.is_admin());
drop policy if exists pay_ins on public.payments; create policy pay_ins on public.payments for insert with check (owner = auth.uid() and data->>'status' = 'pending');
drop policy if exists pay_upd on public.payments; create policy pay_upd on public.payments for update using (public.is_admin());

-- service_requests : le client et l'administration
drop policy if exists s_sel on public.service_requests; create policy s_sel on public.service_requests for select using (owner = auth.uid() or public.is_admin());
drop policy if exists s_ins on public.service_requests; create policy s_ins on public.service_requests for insert with check (owner = auth.uid());
drop policy if exists s_upd on public.service_requests; create policy s_upd on public.service_requests for update using (owner = auth.uid() or public.is_admin());

-- radios (réservé à un usage futur : les radios sont aujourd'hui des profils de type « radio »)
drop policy if exists r_sel on public.radios; create policy r_sel on public.radios for select using (true);
drop policy if exists r_all on public.radios; create policy r_all on public.radios for all using (owner = auth.uid() or public.is_admin());

-- chat : lecture pour les membres connectés (messages privés : seulement les 2 participants)
drop policy if exists m_sel on public.chat_messages; create policy m_sel on public.chat_messages for select using (
  auth.uid() is not null and (not (data->>'room' like 'dm:%') or data->>'room' like '%' || auth.uid()::text || '%' or public.is_admin()));
drop policy if exists m_ins on public.chat_messages; create policy m_ins on public.chat_messages for insert with check (owner = auth.uid());
drop policy if exists m_del on public.chat_messages; create policy m_del on public.chat_messages for delete using (owner = auth.uid() or public.is_admin());

-- partner_requests : tout le monde peut écrire, seule l'administration lit
drop policy if exists pr_ins on public.partner_requests; create policy pr_ins on public.partner_requests for insert with check (true);
drop policy if exists pr_sel on public.partner_requests; create policy pr_sel on public.partner_requests for select using (public.is_admin());
drop policy if exists pr_upd on public.partner_requests; create policy pr_upd on public.partner_requests for update using (public.is_admin());

-- settings : lecture publique, écriture administration
drop policy if exists st_sel on public.settings; create policy st_sel on public.settings for select using (true);
drop policy if exists st_all on public.settings; create policy st_all on public.settings for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Temps réel (chat et back-office) ----------
do $$ begin
  begin alter publication supabase_realtime add table public.chat_messages; exception when others then null; end;
  begin alter publication supabase_realtime add table public.payments; exception when others then null; end;
  begin alter publication supabase_realtime add table public.service_requests; exception when others then null; end;
end $$;

-- ---------- Stockage des fichiers ----------
insert into storage.buckets (id, name, public) values
  ('videos','videos',true),('posters','posters',true),('avatars','avatars',true),('logos','logos',true)
on conflict (id) do nothing;
drop policy if exists "lecture publique" on storage.objects;
create policy "lecture publique" on storage.objects for select using (bucket_id in ('videos','posters','avatars','logos'));
drop policy if exists "envoi membres" on storage.objects;
create policy "envoi membres" on storage.objects for insert to authenticated with check (bucket_id in ('videos','posters','avatars','logos'));
drop policy if exists "suppression proprietaire" on storage.objects;
create policy "suppression proprietaire" on storage.objects for delete using (owner = auth.uid() or public.is_admin());

-- =====================================================================
-- DERNIÈRE ÉTAPE : devenir administrateur
-- 1. Inscrivez-vous sur le site avec votre numéro (ex. 074 12 98 12).
-- 2. Exécutez la ligne suivante (le numéro sans espaces) :
--    insert into public.admins (uid) select id from auth.users where email = '074129812@gabaomovies.app';
-- 3. Ouvrez admin.html et connectez-vous avec ce numéro et votre mot de passe.
-- =====================================================================
