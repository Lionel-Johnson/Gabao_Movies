/* Gabao Movies — couche de données
   Développé par Lionel Concept

   Deux modes, même code pour l'application et le back-office :
   • Démonstration (GM.CONFIG.supabaseUrl vide) : tout est gardé dans le navigateur (localStorage).
   • Supabase (URL + clé renseignées dans js/config.js) : les données sont lues et écrites dans la base,
     les messages du chat arrivent en temps réel, les fichiers vont dans le stockage Supabase.

   Confidentialité : les coordonnées (téléphone, e-mail, WhatsApp, adresse) sont rangées à part
   (clé locale « contacts », table Supabase « contacts ») et ne sont lues que par le back-office. */
'use strict';
window.GM = window.GM || {};
(() => {
const C = GM.CONFIG || {};
const mem = {};
const LS = {
 get(k, d) { try { const v = localStorage.getItem('gm_' + k); return v ? JSON.parse(v) : d } catch (e) { return k in mem ? mem[k] : d } },
 set(k, v) { mem[k] = v; try { localStorage.setItem('gm_' + k, JSON.stringify(v)) } catch (e) { } }
};
/* Tables synchronisées : clé locale → table Supabase */
const MAP = { users: 'profiles', contacts: 'contacts', ups: 'videos', tx: 'payments', sreq: 'service_requests', radios: 'radios', chat: 'chat_messages', preq: 'partner_requests', settings: 'settings' };
const listeners = {};
let sb = null;

const DB = {
 on: false,
 local: LS,
 /* Démarrage : charge supabase-js depuis le CDN si la base est configurée */
 async init() {
  if (!C.supabaseUrl || !C.supabaseKey) return false;
  try {
   if (!window.supabase) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'; s.onload = ok; s.onerror = ko; document.head.append(s) });
   sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey);
   DB.on = true; DB.sb = sb;
   Object.keys(listeners).forEach(attach);
   return true;
  } catch (e) { console.warn('[Gabao] Supabase indisponible, mode démonstration.', e); return false }
 },
 /* Lecture d'une collection : renvoie un tableau d'objets */
 async pull(key) {
  if (!DB.on) return LS.get(key, []);
  const { data, error } = await sb.from(MAP[key]).select('id,data,created_at').order('created_at', { ascending: false }).limit(2000);
  if (error) { console.warn('[Gabao] lecture', key, error.message); return LS.get(key, []) }
  const rows = data.map(r => ({ ...r.data, id: r.id }));
  LS.set(key, rows); return rows;
 },
 /* Écriture d'un élément (création ou mise à jour) */
 async put(key, obj) {
  const arr = LS.get(key, []); const i = arr.findIndex(x => x.id === obj.id);
  if (i < 0) arr.unshift(obj); else arr[i] = obj; LS.set(key, arr); emit(key, obj);
  if (DB.on) {
   /* Nouvelle demande de partenariat (visiteur non connecté) : simple insertion — un « upsert » exige le droit de lecture, réservé à l'administration */
   const t = sb.from(MAP[key]), row = { id: obj.id, data: obj };
   const { error } = await (key === 'preq' && i < 0 ? t.insert(row) : t.upsert(row));
   if (error) console.warn('[Gabao] écriture', key, error.message)
  }
  return obj;
 },
 /* Remplace toute la collection locale (et écrit chaque élément modifié en base) */
 async save(key, arr) { LS.set(key, arr); if (DB.on) for (const o of arr) await sb.from(MAP[key]).upsert({ id: o.id, data: o }) },
 async del(key, id) {
  LS.set(key, LS.get(key, []).filter(x => x.id !== id)); emit(key, null);
  if (DB.on) await sb.from(MAP[key]).delete().eq('id', id);
 },
 /* Abonnement : appelé quand la collection change (autre onglet, ou temps réel Supabase) */
 sub(key, cb) {
  (listeners[key] = listeners[key] || []).push(cb);
  attach(key);
 },
 /* Envoi d'un fichier (vidéo, affiche, logo, photo) : renvoie son adresse publique, ou '' en démonstration */
 async upload(bucket, file) {
  if (!DB.on || !file) return '';
  const path = Date.now() + '-' + file.name.normalize('NFD').replace(/[^\w.-]+/g, '-');
  const { error } = await sb.storage.from(bucket).upload(path, file, { upsert: false });
  if (error) { console.warn('[Gabao] envoi', error.message); return '' }
  return sb.storage.from(bucket).getPublicUrl(path).data.publicUrl;
 },
 /* Comptes Supabase : le numéro de téléphone sert d'identifiant (adresse technique tel@gabaomovies.app). */
 async signUp(phone, pw) { if (!DB.on) return { ok: true }; const { data, error } = await sb.auth.signUp({ email: phone + '@gabaomovies.app', password: pw }); return error ? { ok: false, msg: error.message } : { ok: true, uid: data.user && data.user.id } },
 async signIn(phone, pw) { if (!DB.on) return { ok: true }; const { data, error } = await sb.auth.signInWithPassword({ email: phone + '@gabaomovies.app', password: pw }); return error ? { ok: false, msg: error.message } : { ok: true, uid: data.user.id } },
 async signOut() { if (DB.on) await sb.auth.signOut() },
 /* Liste des administrateurs ({id, primary}) — lisible par les administrateurs seulement ; « primary » = administrateur principal, protégé */
 async admins() {
  if (!DB.on) return [];
  const { data, error } = await sb.from('admins').select('user_id,is_primary');
  return error || !data ? [] : data.map(r => ({ id: r.user_id, primary: !!r.is_primary }));
 },
 /* Donne ou retire les droits d'administrateur (la base n'accepte que l'action d'un administrateur, et jamais le retrait de soi-même) */
 async setAdmin(uid, on) {
  if (!DB.on) return { ok: true };
  if (on) { const { error } = await sb.from('admins').insert({ user_id: uid }); return error && error.code !== '23505' ? { ok: false, msg: "Impossible de donner les droits : " + error.message } : { ok: true } }
  const { data, error } = await sb.from('admins').delete().eq('user_id', uid).select();
  if (error) return { ok: false, msg: error.message };
  return data && data.length ? { ok: true } : { ok: false, msg: "Impossible de retirer ce compte (vous ne pouvez pas retirer votre propre accès administrateur)." };
 },
 /* Le compte connecté est-il administrateur ? Réponse du SERVEUR (fonction is_admin() de la base, liée à la table « admins »).
    Hors Supabase (démonstration) ou sans session : toujours false. Le navigateur ne peut pas se déclarer administrateur lui-même. */
 async isAdmin() {
  if (!DB.on) return false;
  try {
   const { data: s } = await sb.auth.getSession();
   if (!s || !s.session) return false;
   const { data, error } = await sb.rpc('is_admin');
   return !error && data === true;
  } catch (e) { return false }
 }
};

/* Réglages globaux (objet unique, ligne « global » en base) */
DB.settings = () => LS.get('settings', {});
DB.setSettings = async o => { LS.set('settings', o); if (DB.on) await sb.from('settings').upsert({ id: 'global', data: o }) };
DB.pullSettings = async () => { if (!DB.on) return DB.settings(); const { data } = await sb.from('settings').select('data').eq('id', 'global').maybeSingle(); if (data) LS.set('settings', data.data); return DB.settings() };

/* Droits d'accès recalculés à partir des paiements validés (une seule source de vérité : les paiements) */
DB.rights = () => {
 const buys = JSON.parse(JSON.stringify(LS.get('buys0', {}))), passes = { ...LS.get('passes0', {}) }, days = (GM.PASS || { days: 30 }).days;
 LS.get('tx', []).filter(t => t.status === 'ok').sort((a, b) => a.at - b.at).forEach(t => {
  if (t.kind === 'item' && t.target) (buys[t.u] = buys[t.u] || []).includes(t.target) || buys[t.u].push(t.target);
  if (t.kind === 'pass') passes[t.u] = Math.max(t.vat || t.at, passes[t.u] || 0) + days * 864e5;
 });
 LS.set('buys', buys); LS.set('passes', passes);
};

/* Application d'un paiement validé (paiement immédiat, ou validation manuelle dans le back-office) */
GM.applyTx = function (tx) {
 const F = (GM.CONFIG || {}).fees || {}; const mod = DB.settings().moderation ?? (GM.CONFIG || {}).moderation;
 tx.status = 'ok'; tx.vat = Date.now(); DB.put('tx', tx);
 if (tx.kind === 'item') { const v = LS.get('ups', []).find(x => x.id === tx.target); if (v) { v.sales = (v.sales || 0) + 1; v.gross = (v.gross || 0) + tx.amt; v.rev = (v.rev || 0) + Math.round(tx.amt * (100 - (F.commission || 0)) / 100); DB.put('ups', v) } }
 if (tx.kind === 'publish') { const v = LS.get('ups', []).find(x => x.id === tx.target); if (v) { v.feePaid = true; v.status = mod ? 'attente' : 'publie'; v.pubAt = Date.now(); DB.put('ups', v) } }
 if (tx.kind === 'signup') { const u = LS.get('users', []).find(x => x.id === tx.u); if (u) { u.paid = true; u.paidAt = Date.now(); DB.put('users', u) } }
 if (tx.kind === 'service') { const r = LS.get('sreq', []).find(x => x.id === tx.target); if (r) { r.status = 'payee'; r.paidAt = Date.now(); DB.put('sreq', r) } }
 DB.rights();
};
GM.rejectTx = function (tx, why) {
 tx.status = 'rejected'; tx.why = why || ''; DB.put('tx', tx);
 if (tx.kind === 'publish') { const v = LS.get('ups', []).find(x => x.id === tx.target); if (v) { v.status = 'impaye'; DB.put('ups', v) } }
 if (tx.kind === 'service') { const r = LS.get('sreq', []).find(x => x.id === tx.target); if (r) { r.status = 'impaye'; DB.put('sreq', r) } }
};
/* Branche le temps réel Supabase sur une collection (une seule fois) */
function attach(key) {
 if (!DB.on || !listeners[key] || listeners[key].rt || !MAP[key]) return;
 listeners[key].rt = sb.channel('rt-' + key).on('postgres_changes', { event: '*', schema: 'public', table: MAP[key] }, p => {
  const row = p.new && p.new.id ? { ...p.new.data, id: p.new.id } : null;
  const arr = LS.get(key, []);
  if (p.eventType === 'DELETE') LS.set(key, arr.filter(x => x.id !== (p.old && p.old.id)));
  else if (row) { const i = arr.findIndex(x => x.id === row.id); if (i < 0) arr.unshift(row); else arr[i] = row; LS.set(key, arr) }
  emit(key, row);
 }).subscribe();
}
function emit(key, row) { (listeners[key] || []).forEach(f => { try { f(row) } catch (e) { console.error(e) } }) }
/* Synchronisation entre onglets du même navigateur (démonstration du chat à plusieurs) */
window.addEventListener('storage', e => { if (e.key && e.key.startsWith('gm_')) { const k = e.key.slice(3); mem[k] = undefined; emit(k, null) } });
GM.DB = DB;
})();
