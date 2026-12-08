/* Gabao Movies — back-office
   Développé par Lionel Concept
   Sommaire : 1 Outils · 2 Données · 3 Connexion · 4 Navigation · 5 Tableau de bord · 6 Membres (cartes)
              7 Publications · 8 Paiements · 9 Mises en relation · 10 Radios · 11 Chat · 12 Partenaires
              13 Réglages (sauvegarde, démo) · 14 Événements · 15 Démarrage
   Seul le back-office lit les coordonnées privées des membres (clé « contacts » / table Supabase « contacts »). */
'use strict';
{
/* ---------- 1. Outils ---------- */
const {CONFIG,DB,SERVICES,PROVIDERS,RADIOS,ARTIST_TYPES,ARTS,PARTNERS,CATALOG,PROVINCES}=GM;
const F=CONFIG.fees,LS=DB.local;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>Number(n||0).toLocaleString('fr-FR');
const fcfa=n=>num(n)+' FCFA';
const DAY=864e5;
const fmtD=t=>t?new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}):'—';
const fmtDT=t=>t?new Date(t).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'—';
const ago=t=>{const s=(Date.now()-t)/1000;return s<60?"à l'instant":s<3600?Math.floor(s/60)+' min':s<86400?Math.floor(s/3600)+' h':Math.floor(s/86400)+' j'};
const initials=n=>String(n||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const telFmt=p=>{p=String(p||'').replace(/\D/g,'');return p.length===9?p.replace(/(\d{3})(\d\d)(\d\d)(\d\d)/,'$1 $2 $3 $4'):p};
const waLink=(p,msg)=>{p=String(p||'').replace(/\D/g,'').replace(/^0/,'');if(!p)return '';return 'https://wa.me/241'+p+(msg?'?text='+encodeURIComponent(msg):'')};
const ROLE={admin:['Admin','🛡️','#ff5a5a'],viewer:['Internaute','👤','#6fa2ec'],filmmaker:['Cinéaste','🎬','#fcd116'],artist:['Artiste','🎤','#ff4fa3'],channel:['Chaîne','📺','#00e0c0'],radio:['Radio','📻','#ff9a3a'],provider:['Prestataire','🎉','#19c977']};
/* Compte professionnel = ni internaute ni administrateur (ces deux types n'ont pas d'activation à payer) */
const isPro=u=>u.role!=='viewer'&&u.role!=='admin';
const atype=k=>(ARTIST_TYPES.find(a=>a[0]===k)||[])[1]||'';
const artL=k=>(ARTS.find(a=>a[0]===k)||[])[1]||'';
const roleTxt=u=>(u.id===PRIM?'Admin principal':(ROLE[u.role]||['?'])[0])+(u.role==='artist'&&u.sub?' · '+atype(u.sub)+(u.art?' ('+artL(u.art)+')':''):'')+(u.role==='provider'&&u.cat?' · '+(u.cat==='choreo'?'Chorégraphie':'Événementiel'):'');
const svcItem=id=>Object.values(SERVICES).flatMap(c=>c.items).find(i=>i.id===id);
const KIND={item:'Achat de film',pass:'Pass Gabao',publish:'Frais de publication',signup:'Inscription pro',service:'Mise en relation',old:'Achat (v2)'};
const ST={ok:'Validé',pending:'À vérifier',rejected:'Refusé'};
const SR=[['attente_paiement','Frais à payer'],['a_verifier','Paiement à vérifier'],['payee','Payée · à traiter'],['en_cours','Mise en relation en cours'],['mis_en_relation','Mis en relation'],['terminee','Terminée'],['annulee','Annulée'],['impaye','Paiement refusé']];
const VS={publie:'En ligne',attente:'En attente de validation',paiement:'Frais non payés',verif:'Paiement en vérification',impaye:'Paiement refusé',refuse:'Refusée',masque:'Masquée'};
const st=(k,l)=>`<span class="st st-${k}">${esc(l)}</span>`;
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;$('#toastBox').append(t);setTimeout(()=>t.remove(),3200)}
function modal(h){$('#modal').innerHTML=`<div class="ovl" id="ovl"><div class="sheet wide-sheet" role="dialog" aria-modal="true">${h}</div></div>`;document.body.style.overflow='hidden'}
function close(){$('#modal').innerHTML='';document.body.style.overflow=''}
const backBtn=()=>`<button class="back-big" data-close><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 5l-7 7 7 7"/></svg><span>Retour</span></button>`;
function csv(name,rows){const s=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+s],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}

/* ---------- 2. Données ---------- */
let D={};
/* Identifiants des administrateurs : la table « admins » de la base fait foi, pas le profil du membre */
let ADM=new Set(),PRIM=null;
function load(){D={users:LS.get('users',[]),contacts:LS.get('contacts',[]),ups:LS.get('ups',[]),tx:LS.get('tx',[]),sreq:LS.get('sreq',[]),chat:LS.get('chat',[]),preq:LS.get('preq',[]),views:LS.get('views',{}),settings:DB.settings()};
 if(DB.on)D.users.forEach(u=>{if(ADM.has(u.id))u.role='admin';else if(u.role==='admin')u.role='viewer'})}
const contact=id=>D.contacts.find(c=>c.id===id)||{};
const user=id=>D.users.find(u=>u.id===id);
const pub=u=>u?(u.chan||u.name):'—';
const save=(k,o)=>{DB.put(k,o);load()};

/* ---------- 3. Connexion ---------- */
const SKEY='gm_admin_ok';
function gate(){
 $('#gateFields').innerHTML=DB.on?`<label>Téléphone administrateur<input name="phone" inputmode="tel" required autocomplete="username"></label><label>Mot de passe<input name="pw" type="password" required autocomplete="current-password"></label>`
 :`<label>Code d'accès<input name="pin" type="password" inputmode="numeric" required autocomplete="current-password" placeholder="••••"></label><p class="note" style="margin:0">Mode démonstration : le code se règle dans <code>js/config.js</code> (adminPin).</p>`;
 $('#fGate input').focus();
}
async function gateSubmit(d){
 if(DB.on){const ph=String(d.phone).replace(/\D/g,'').replace(/^241/,'');const r=await DB.signIn(ph,d.pw);if(!r.ok){$('#gateErr').textContent='Identifiants incorrects.';return}
  if(!await DB.isAdmin()){$('#gateErr').textContent="Ce compte n'est pas administrateur.";await DB.signOut();return}}
 else if(String(d.pin)!==String(CONFIG.adminPin)){$('#gateErr').textContent='Code incorrect.';return}
 sessionStorage.setItem(SKEY,'1');start();
}

/* ---------- 4. Navigation ---------- */
const SECS=[['dash','Tableau de bord','📊','Vue d’ensemble en temps réel de la plateforme.'],['members','Membres','👥','Tous les inscrits, avec leurs coordonnées complètes (confidentiel).'],['pubs','Publications','🎬','Validation, 18+, retrait des vidéos publiées.'],['pays','Paiements','💳','Encaissements Mobile Money et vérification des références SMS.'],['svc','Mises en relation','🤝','Demandes de prestations : attribuez le prestataire et mettez en contact.'],['radios','Radios','📻','Radios inscrites et flux en ligne.'],['chat','Chat','💬','Modération des salons et messages privés.'],['partners','Partenaires','🏛️','Demandes de partenariat et partenaires institutionnels.'],['settings','Réglages','⚙️','Modération, sauvegarde, données de démonstration.']];
let sec='dash',memF='all',memQ='',payF='pending',pubF='all',svcF='open';
function counts(){return{pays:D.tx.filter(t=>t.status==='pending').length,svc:D.sreq.filter(r=>['payee','a_verifier','en_cours'].includes(r.status)).length,pubs:D.ups.filter(v=>v.status==='attente'||v.status==='verif').length,partners:D.preq.filter(p=>p.status==='new').length,members:D.users.filter(u=>Date.now()-(u.at||0)<7*DAY).length}}
function nav(){const c=counts();$('#secNav').innerHTML=SECS.map(([k,l,ic])=>`<button data-sec="${k}" class="${k===sec?'on':''}"><span class="si">${ic}</span><span>${l}</span>${c[k]?`<b class="nb${k==='members'?' new':''}">${c[k]}</b>`:''}</button>`).join('')}
function go(k){sec=k;location.hash=k;const S=SECS.find(s=>s[0]===k);$('#secTitle').textContent=S[1];$('#secLead').textContent=S[3];load();nav();({dash,members,pubs,pays,svc,radios,chat,partners,settings}[k])();window.scrollTo(0,0)}

/* ---------- 5. Tableau de bord ---------- */
function dash(){
 const ok=D.tx.filter(t=>t.status==='ok'),now=Date.now(),m0=new Date(new Date().getFullYear(),new Date().getMonth(),1).getTime();
 const rev=ok.reduce((s,t)=>s+(t.amt||0),0),revM=ok.filter(t=>(t.vat||t.at)>=m0).reduce((s,t)=>s+t.amt,0);
 const comm=ok.filter(t=>t.kind==='item').reduce((s,t)=>s+t.amt*F.commission/100,0);
 const platform=ok.filter(t=>t.kind!=='item').reduce((s,t)=>s+t.amt,0)+comm;
 const pros=D.users.filter(u=>isPro(u)),active=pros.filter(u=>u.paid);
 const c=counts();
 const kpi=[['Membres inscrits',D.users.length,'👥',`+${D.users.filter(u=>now-(u.at||0)<7*DAY).length} cette semaine`,'#6fa2ec','members'],
  ['Comptes pro actifs',active.length,'⭐',`${pros.length-active.length} en attente d'activation`,'#fcd116','members'],
  ['Vidéos en ligne',D.ups.filter(v=>v.status==='publie').length+CATALOG.length,'🎬',`${D.ups.length} publiées par les créateurs`,'#00e0c0','pubs'],
  ['Encaissé (total)',rev,'💰',`${fcfa(revM)} ce mois-ci`,'#19c977','pays',1],
  ['Revenu Gabao Movies',Math.round(platform),'🏦',`commission ${F.commission} % incluse`,'#00a65a','pays',1],
  ['Paiements à vérifier',c.pays,'⏳','références SMS à contrôler','#ff9a3a','pays'],
  ['Mises en relation à traiter',c.svc,'🤝',`${D.sreq.length} demandes au total`,'#ff4fa3','svc'],
  ['Messages du chat',D.chat.length,'💬',`${D.chat.filter(m=>now-m.at<DAY).length} dernières 24 h`,'#3a75c4','chat']];
 const days=30,byDay=[...Array(days)].map((_,i)=>{const d0=new Date();d0.setHours(0,0,0,0);const t0=d0.getTime()-(days-1-i)*DAY;return{t:t0,v:ok.filter(t=>(t.vat||t.at)>=t0&&(t.vat||t.at)<t0+DAY).reduce((s,t)=>s+t.amt,0)}});
 const src=Object.entries(KIND).map(([k,l])=>[l,ok.filter(t=>t.kind===k).reduce((s,t)=>s+t.amt,0)]).filter(x=>x[1]);
 const roles=Object.keys(ROLE).map(k=>[ROLE[k][0],D.users.filter(u=>u.role===k).length,ROLE[k][2]]).filter(x=>x[1]);
 const sign=[...Array(14)].map((_,i)=>{const d0=new Date();d0.setHours(0,0,0,0);const t0=d0.getTime()-(13-i)*DAY;return{t:t0,v:D.users.filter(u=>(u.at||0)>=t0&&(u.at||0)<t0+DAY).length}});
 const feed=[...D.users.map(u=>({at:u.at,ic:ROLE[u.role]?.[1]||'👤',t:`<b>${esc(pub(u))}</b> s'est inscrit(e) · ${esc(roleTxt(u))}`,go:`data-member="${esc(u.id)}"`})),
  ...D.tx.map(t=>({at:t.at,ic:'💳',t:`${esc(KIND[t.kind]||t.kind)} · <b>${fcfa(t.amt)}</b> · ${esc(t.name||'')} ${st(t.status,ST[t.status]||t.status)}`,go:'data-sec="pays"'})),
  ...D.sreq.map(r=>({at:r.at,ic:'🤝',t:`Demande <b>${esc((svcItem(r.item)||{}).n||r.item)}</b> · ${esc(r.uname||'')}`,go:`data-sreq="${esc(r.id)}"`})),
  ...D.ups.map(v=>({at:v.at,ic:'🎬',t:`Publication « <b>${esc(v.t)}</b> » · ${esc(v.ownerName||'')}`,go:'data-sec="pubs"'}))].sort((a,b)=>b.at-a.at).slice(0,12);
 const top=[...D.ups].sort((a,b)=>((D.views[b.id]||0)+(b.sales||0)*10)-((D.views[a.id]||0)+(a.sales||0)*10)).slice(0,5);
 $('#sec').innerHTML=`${!D.users.length?`<div class="glass panel demo-cta"><b>La plateforme est encore vide.</b><p class="note">Générez des données de démonstration pour voir le tableau de bord en action (elles s'effacent en un clic dans Réglages).</p><button class="btn pri" data-act="seed">Générer des données de démonstration</button></div>`:''}
 <div class="kpis">${kpi.map(([l,v,ic,sub,col,s,money])=>`<button class="kpi glass" data-sec="${s}" style="--kc:${col}"><span class="ki">${ic}</span><span class="kl">${l}</span><b class="kval" data-count="${v}" data-money="${money?1:''}">${money?fcfa(v):num(v)}</b><small>${esc(sub)}</small></button>`).join('')}</div>
 <div class="dgrid">
  <section class="glass panel span2"><h2 class="ttl">Encaissements des 30 derniers jours</h2>${areaChart(byDay)}</section>
  <section class="glass panel"><h2 class="ttl">Membres par type</h2>${donut(roles)}</section>
  <section class="glass panel"><h2 class="ttl">Revenus par source</h2>${bars(src)}</section>
  <section class="glass panel"><h2 class="ttl">Inscriptions · 14 jours</h2>${colChart(sign)}</section>
  <section class="glass panel"><h2 class="ttl">À traiter</h2><div class="todo">
   <button data-sec="pays"><b>${c.pays}</b><span>paiement(s) à vérifier</span></button>
   <button data-sec="svc"><b>${c.svc}</b><span>mise(s) en relation</span></button>
   <button data-sec="pubs"><b>${c.pubs}</b><span>publication(s) en attente</span></button>
   <button data-sec="partners"><b>${c.partners}</b><span>demande(s) de partenariat</span></button></div></section>
  <section class="glass panel span2"><h2 class="ttl">Activité récente</h2><div class="feed">${feed.map(f=>`<button ${f.go}><span class="fi">${f.ic}</span><span>${f.t}</span><small>${ago(f.at)}</small></button>`).join('')||'<p class="note">Aucune activité.</p>'}</div></section>
  <section class="glass panel"><h2 class="ttl">Top vidéos des créateurs</h2><ol class="rank">${top.map((v,i)=>`<li><div><span class="n">${i+1}</span><span class="th">${v.img?`<img src="${esc(v.img)}" alt="">`:`<span class="thi">${esc(initials(v.t))}</span>`}</span><span><b>${esc(v.t)}</b><small>${num(D.views[v.id]||0)} vues · ${num(v.sales||0)} ventes · ${fcfa(v.gross||0)}</small></span></div></li>`).join('')||'<p class="note">Aucune vidéo publiée.</p>'}</ol></section>
 </div>`;
 countUp();
}
function countUp(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;$$('.kval[data-count]').forEach(el=>{const to=+el.dataset.count,m=el.dataset.money;const t0=performance.now();const f=now=>{const k=Math.min(1,(now-t0)/900),v=Math.round(to*(1-Math.pow(1-k,3)));el.textContent=m?fcfa(v):num(v);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}
/* Graphiques SVG (sans bibliothèque) */
function areaChart(pts){
 const W=640,H=220,P=34,max=Math.max(1,...pts.map(p=>p.v)),x=i=>P+i*(W-P-10)/(pts.length-1),y=v=>H-24-(v/max)*(H-50);
 const line=pts.map((p,i)=>`${i?'L':'M'}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ');
 const grid=[0,.5,1].map(k=>`<line x1="${P}" x2="${W-10}" y1="${y(max*k)}" y2="${y(max*k)}" class="gl"/><text x="${P-6}" y="${y(max*k)+4}" text-anchor="end" class="ax">${max*k>=1000?Math.round(max*k/1000)+'k':Math.round(max*k)}</text>`).join('');
 const lab=pts.map((p,i)=>i%5===0||i===pts.length-1?`<text x="${x(i)}" y="${H-6}" text-anchor="middle" class="ax">${new Date(p.t).getDate()}/${new Date(p.t).getMonth()+1}</text>`:'').join('');
 const total=pts.reduce((s,p)=>s+p.v,0);
 return `<p class="note" style="margin:0 0 6px">Total : <b style="color:var(--y)">${fcfa(total)}</b></p><svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Encaissements par jour, total ${fcfa(total)}"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fcd116" stop-opacity=".45"/><stop offset="1" stop-color="#00a65a" stop-opacity="0"/></linearGradient><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#00a65a"/><stop offset=".5" stop-color="#fcd116"/><stop offset="1" stop-color="#3a75c4"/></linearGradient></defs>${grid}<path d="${line} L${x(pts.length-1)} ${H-24} L${x(0)} ${H-24}Z" fill="url(#ga)"/><path d="${line}" fill="none" stroke="url(#gl)" stroke-width="3" stroke-linejoin="round" class="draw"/>${pts.map((p,i)=>p.v?`<circle cx="${x(i)}" cy="${y(p.v)}" r="3.5" fill="#fcd116"><title>${fmtD(p.t)} : ${fcfa(p.v)}</title></circle>`:'').join('')}${lab}</svg>`;
}
function donut(rows){
 const tot=rows.reduce((s,r)=>s+r[1],0);if(!tot)return '<p class="note">Aucun membre.</p>';
 let a=-Math.PI/2;const R=70,r=44,cx=90,cy=90;
 const seg=rows.map(([l,v,c])=>{const a2=a+v/tot*Math.PI*2-.0001,L=a2-a>Math.PI?1:0,p=(t,rr)=>`${(cx+rr*Math.cos(t)).toFixed(2)} ${(cy+rr*Math.sin(t)).toFixed(2)}`;const d=`M${p(a,R)} A${R} ${R} 0 ${L} 1 ${p(a2,R)} L${p(a2,r)} A${r} ${r} 0 ${L} 0 ${p(a,r)}Z`;a=a2;return `<path d="${d}" fill="${c}"><title>${l} : ${v}</title></path>`}).join('');
 return `<div class="donut"><svg viewBox="0 0 180 180" role="img" aria-label="Répartition des membres">${seg}<text x="90" y="88" text-anchor="middle" class="dn">${tot}</text><text x="90" y="106" text-anchor="middle" class="ax">membres</text></svg><ul>${rows.map(([l,v,c])=>`<li><i style="background:${c}"></i>${l}<b>${v}</b></li>`).join('')}</ul></div>`;
}
function bars(rows){const max=Math.max(1,...rows.map(r=>r[1]));return rows.length?`<div class="hbars">${rows.sort((a,b)=>b[1]-a[1]).map(([l,v])=>`<div><span>${esc(l)}</span><b>${fcfa(v)}</b><i style="--w:${v/max}"></i></div>`).join('')}</div>`:'<p class="note">Aucun encaissement.</p>'}
function colChart(pts){const max=Math.max(1,...pts.map(p=>p.v));return `<div class="cols">${pts.map(p=>`<div title="${fmtD(p.t)} : ${p.v}"><i style="--h:${p.v/max}"></i><small>${new Date(p.t).getDate()}</small></div>`).join('')}</div>`}

/* ---------- 6. Membres : cartes retournables (même principe que les talents) ---------- */
function members(){
 const L=D.users.filter(u=>memF==='all'||u.role===memF||(memF==='inactive'&&isPro(u)&&!u.paid)||(memF==='blocked'&&u.blocked))
  .filter(u=>{if(!memQ)return true;const c=contact(u.id);return [u.name,u.chan,c.full,c.phone,c.email,c.wa,u.city,c.city,roleTxt(u)].join(' ').toLowerCase().includes(memQ.toLowerCase())}).sort((a,b)=>(b.at||0)-(a.at||0));
 const chips=[['all','Tous',D.users.length],...Object.keys(ROLE).map(k=>[k,ROLE[k][0],D.users.filter(u=>u.role===k).length]),['inactive','À activer',D.users.filter(u=>isPro(u)&&!u.paid).length],['blocked','Bloqués',D.users.filter(u=>u.blocked).length]];
 $('#sec').innerHTML=`<div class="tools glass"><label class="sbox"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 6 6"/></svg><input id="memQ" type="search" placeholder="Nom, téléphone, e-mail, ville…" value="${esc(memQ)}"></label><button class="btn sm" data-act="csvMembers">Exporter (CSV)</button></div>
 <div class="chips lchips">${chips.map(([k,l,n])=>`<button class="chip${memF===k?' on':''}" data-memf="${k}">${l} <small>${n}</small></button>`).join('')}</div>
 <p class="note">🔒 Coordonnées confidentielles : touchez une carte pour la retourner, « Fiche complète » pour tout voir.</p>
 <div class="tgrid mgrid">${L.map(mcard).join('')||'<p class="empty" style="margin:0">Aucun membre.</p>'}</div>`;
 requestAnimationFrame(()=>$$('.mgrid .rv').forEach((e,i)=>setTimeout(()=>e.classList.add('in'),i*40)));
}
function mcard(u){
 const c=contact(u.id),R=ROLE[u.role]||['?','👤','#fcd116'],nv=D.ups.filter(v=>v.owner===u.id).length,nt=D.tx.filter(t=>t.u===u.id&&t.status==='ok').length;
 return `<div class="tcard mcard rv" data-mc="${esc(u.id)}" style="--glow:${R[2]}99;--tc:${R[2]}"><div class="tin">
 <button class="tface tfront" aria-expanded="false" aria-label="${esc(pub(u))} — voir les coordonnées">${u.photo?`<img src="${esc(u.photo)}" alt="">`:`<span class="mface" style="--c:${R[2]}"><span>${esc(initials(c.full||u.name))}</span></span>`}
  <span class="trole">${R[1]} ${esc(R[0])}</span>${u.blocked?'<span class="mflag bad">Bloqué</span>':isPro(u)&&!u.paid?'<span class="mflag">À activer</span>':Date.now()-(u.at||0)<7*DAY?'<span class="mflag new">Nouveau</span>':''}
  <span class="tplate"><b>${esc(pub(u))}</b><small>${esc(roleTxt(u))}${u.city||c.city?' · '+esc(u.city||c.city):''}</small><span class="hint">Touchez pour les coordonnées</span></span></button>
 <div class="tface tback" inert><span class="r">${R[1]} ${esc(roleTxt(u))}</span><h3>${esc(c.full||u.name)}</h3>
  <dl><dt>Nom public</dt><dd>${esc(pub(u))}</dd><dt>Téléphone</dt><dd>${c.phone?`<a href="tel:+241${esc(c.phone.replace(/^0/,''))}">${esc(telFmt(c.phone))}</a>`:'—'}</dd><dt>WhatsApp</dt><dd>${esc(telFmt(c.wa)||'= téléphone')}</dd><dt>E-mail</dt><dd>${c.email?`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:'—'}</dd><dt>Province</dt><dd>${esc([c.prov,c.city].filter(Boolean).join(' · ')||'—')}</dd><dt>Inscrit</dt><dd>${fmtD(u.at)}</dd></dl>
  <div class="bio"><p>${esc(u.bio||'')}</p><p class="note">${nv} vidéo(s) · ${nt} paiement(s)${isPro(u)?' · compte '+(u.paid?'activé':'non activé'):''}</p></div>
  <div class="ta"><button class="btn sm" data-tflip>↺</button>${c.phone?`<a class="btn sm" href="tel:+241${esc(c.phone.replace(/^0/,''))}">📞</a><a class="btn sm" href="${esc(waLink(c.wa||c.phone))}" target="_blank" rel="noopener">WhatsApp</a>`:''}<button class="btn sm pri" data-member="${esc(u.id)}">Fiche</button></div></div></div></div>`;
}
function flip(c,on){on=on??!c.classList.contains('flip');c.classList.toggle('flip',on);const f=c.querySelector('.tfront'),b=c.querySelector('.tback');f.setAttribute('aria-expanded',on);f.inert=on;b.inert=!on}
function memberSheet(id){
 const u=user(id);if(!u)return;const c=contact(id),R=ROLE[u.role]||['?','👤','#fcd116'];
 const tx=D.tx.filter(t=>t.u===id),vids=D.ups.filter(v=>v.owner===id),reqs=D.sreq.filter(r=>r.u===id||r.pv===id);
 modal(`${backBtn()}<button class="x" data-close aria-label="Fermer">×</button><div class="msheet" style="--tc:${R[2]}">
 <div class="mhead">${u.photo?`<img class="mph" src="${esc(u.photo)}" alt="">`:`<span class="mph mface" style="--c:${R[2]}"><span>${esc(initials(c.full||u.name))}</span></span>`}<div><span class="kick">${R[1]} ${esc(roleTxt(u))}</span><h2>${esc(c.full||u.name)}</h2><p class="note" style="margin:2px 0">Nom public : <b style="color:var(--ink)">${esc(pub(u))}</b> · inscrit le ${fmtD(u.at)}</p>
  <div>${u.role==='admin'?st('ok','Administrateur'):u.role==='viewer'?st('ok','Internaute'):u.paid?st('ok','Compte pro activé'):st('pending','Activation non payée')} ${u.blocked?st('rejected','Bloqué'):''}</div></div></div>
 <div class="pad"><div class="cgrid">
  <div class="glass panel"><h3 class="ttl" style="font-size:16px">🔒 Coordonnées</h3><dl class="kv"><dt>Téléphone</dt><dd>${esc(telFmt(c.phone)||'—')}</dd><dt>WhatsApp</dt><dd>${esc(telFmt(c.wa)||telFmt(c.phone)||'—')}</dd><dt>E-mail</dt><dd>${esc(c.email||'—')}</dd><dt>Province</dt><dd>${esc(c.prov||u.prov||'—')}</dd><dt>Ville</dt><dd>${esc(c.city||u.city||'—')}</dd></dl>
   <div class="acts">${c.phone?`<a class="btn sm" href="tel:+241${esc(c.phone.replace(/^0/,''))}">📞 Appeler</a><a class="btn sm" href="${esc(waLink(c.wa||c.phone,'Bonjour '+(c.full||u.name)+', ici Gabao Movies.'))}" target="_blank" rel="noopener">WhatsApp</a>`:''}${c.email?`<a class="btn sm" href="mailto:${esc(c.email)}?subject=Gabao%20Movies">✉️ E-mail</a>`:''}<button class="btn sm" data-copy="${esc([c.full,telFmt(c.phone),c.email,c.city].filter(Boolean).join(' · '))}">Copier</button></div></div>
  <div class="glass panel"><h3 class="ttl" style="font-size:16px">Profil public</h3><p style="margin:0 0 8px">${esc(u.bio||'Pas de présentation.')}</p>
   ${u.role==='radio'&&u.radio?`<p class="note">📻 FM ${esc(u.radio.f||'—')} · flux : ${u.radio.stream?`<a href="${esc(u.radio.stream)}" target="_blank" rel="noopener">${esc(u.radio.stream)}</a>`:'non renseigné'}</p>`:''}
   ${u.role==='provider'&&u.offers?`<ul class="ol">${Object.entries(u.offers).map(([k,p])=>`<li>${esc((svcItem(k)||{}).n||k)} <b>${fcfa(p)}</b></li>`).join('')}</ul>`:''}
   <label class="flab">Note interne (visible seulement ici)<textarea id="mNote" data-id="${esc(id)}" placeholder="Disponibilités, accord de diffusion, préférences de contact…">${esc(c.note||'')}</textarea></label></div>
 </div>
 ${u.id===PRIM?'<div class="acts"><span class="mflag new">🛡️ Administrateur principal · ce compte est protégé : il ne peut être ni bloqué, ni retiré, ni modifié par un autre administrateur.</span></div>':`<div class="acts">${isPro(u)?`<button class="btn${u.paid?'':' pri'}" data-mact="paid" data-id="${esc(id)}">${u.paid?'Désactiver le compte pro':'Activer le compte pro (sans paiement)'}</button>`:''}<button class="btn" data-mact="block" data-id="${esc(id)}">${u.blocked?'Débloquer':'Bloquer'}</button>
  <label class="sel btn" style="gap:6px">Type<select data-mact="role" data-id="${esc(id)}">${Object.keys(ROLE).map(k=>`<option value="${k}"${u.role===k?' selected':''}>${ROLE[k][0]}</option>`).join('')}</select></label></div>`}
 <h3 class="ttl" style="font-size:16px;margin-top:14px">Paiements (${tx.length})</h3><div class="list">${tx.map(t=>`<div class="li"><div class="tx">${esc(KIND[t.kind]||t.kind)} · ${esc(t.lab||'')}<small>${fmtDT(t.at)} · ${esc(t.ref)}${t.txref?' · SMS '+esc(t.txref):''}</small></div><b>${fcfa(t.amt)}</b>${st(t.status,ST[t.status]||t.status)}</div>`).join('')||'<p class="note">Aucun.</p>'}</div>
 ${vids.length?`<h3 class="ttl" style="font-size:16px">Vidéos (${vids.length})</h3><div class="list">${vids.map(v=>`<div class="li"><div class="tx">${esc(v.t)}<small>${v.price?fcfa(v.price):'Gratuit'} · ${num(v.sales||0)} ventes</small></div>${st(v.status,VS[v.status]||v.status)}</div>`).join('')}</div>`:''}
 ${reqs.length?`<h3 class="ttl" style="font-size:16px">Mises en relation (${reqs.length})</h3><div class="list">${reqs.map(r=>`<button class="li" data-sreq="${esc(r.id)}"><div class="tx">${esc((svcItem(r.item)||{}).n||r.item)}<small>${fmtD(r.date)} · ${esc(r.city)}</small></div>${st(r.status,(SR.find(s=>s[0]===r.status)||[,r.status])[1])}</button>`).join('')}</div>`:''}
 </div></div>`);
}

/* ---------- 7. Publications ---------- */
function pubs(){
 const L=D.ups.filter(v=>pubF==='all'||v.status===pubF).sort((a,b)=>b.at-a.at);
 const ch=[['all','Toutes'],['attente','À valider'],['verif','Paiement à vérifier'],['paiement','Frais non payés'],['publie','En ligne'],['masque','Masquées'],['refuse','Refusées']];
 $('#sec').innerHTML=`<div class="glass panel modbar"><label class="chk"><input type="checkbox" data-act="moderation"${(D.settings.moderation??CONFIG.moderation)?' checked':''}> <span><b>Validation obligatoire</b> avant la mise en ligne des vidéos</span></label></div>
 <div class="chips lchips">${ch.map(([k,l])=>`<button class="chip${pubF===k?' on':''}" data-pubf="${k}">${l} <small>${k==='all'?D.ups.length:D.ups.filter(v=>v.status===k).length}</small></button>`).join('')}</div>
 <div class="plist">${L.map(v=>{const o=user(v.owner);return `<article class="pitem glass"><div class="pth">${v.img?`<img src="${esc(v.img)}" alt="">`:`<span class="thi">${esc(initials(v.t))}</span>`}${v.adult||v.price?'<span class="b18">18+</span>':''}</div>
  <div class="pinfo"><b>${esc(v.t)}</b><small>${esc([v.k,v.g,v.price?fcfa(v.price):'Gratuit'].filter(Boolean).join(' · '))}</small><small>Par <button class="lnk" data-member="${esc(v.owner)}">${esc(pub(o)||v.ownerName)}</button> · ${fmtDT(v.at)} · ${num(D.views[v.id]||0)} vues · ${num(v.sales||0)} ventes</small><p>${esc(v.s||'')}</p>${st(v.status,VS[v.status]||v.status)} ${v.feePaid?st('ok','Frais payés'):''}</div>
  <div class="pact">${v.status!=='publie'?`<button class="btn sm pri" data-vact="publie" data-id="${esc(v.id)}">Mettre en ligne</button>`:`<button class="btn sm" data-vact="masque" data-id="${esc(v.id)}">Masquer</button>`}${v.status==='attente'?`<button class="btn sm" data-vact="refuse" data-id="${esc(v.id)}">Refuser</button>`:''}<button class="btn sm" data-vact="adult" data-id="${esc(v.id)}">${v.adult||v.price?'18+ ✓':'Marquer 18+'}</button><button class="btn sm" data-vact="del" data-id="${esc(v.id)}">Supprimer</button></div></article>`}).join('')||'<p class="empty" style="margin:0">Aucune publication.</p>'}</div>`;
}

/* ---------- 8. Paiements ---------- */
function pays(){
 const L=D.tx.filter(t=>payF==='all'||t.status===payF).sort((a,b)=>b.at-a.at);
 const sum=k=>D.tx.filter(t=>t.status===k).reduce((s,t)=>s+t.amt,0);
 $('#sec').innerHTML=`<div class="kpis sm">${[['Validés',sum('ok'),'#19c977'],['À vérifier',sum('pending'),'#fcd116'],['Refusés',sum('rejected'),'#ff6b7f']].map(([l,v,c])=>`<div class="kpi glass" style="--kc:${c}"><span class="kl">${l}</span><b class="kval">${fcfa(v)}</b></div>`).join('')}</div>
 <div class="glass panel note payinfo">Compte marchand : <b style="color:var(--y)">Airtel Money ${esc(CONFIG.pay.airtelShow)}</b>${CONFIG.pay.moovShow?` · Moov Money ${esc(CONFIG.pay.moovShow)}`:''}. Pour un paiement « J'ai déjà envoyé », comparez la référence SMS et le montant avec l'historique de votre compte Airtel Money avant de valider.</div>
 <div class="tools"><div class="chips lchips" style="padding:0">${[['pending','À vérifier'],['ok','Validés'],['rejected','Refusés'],['all','Tous']].map(([k,l])=>`<button class="chip${payF===k?' on':''}" data-payf="${k}">${l} <small>${k==='all'?D.tx.length:D.tx.filter(t=>t.status===k).length}</small></button>`).join('')}</div><button class="btn sm" data-act="csvPays">Exporter (CSV)</button></div>
 <div class="tbl glass"><table><thead><tr><th>Date</th><th>Membre</th><th>Objet</th><th>Montant</th><th>Opérateur</th><th>Référence</th><th>Statut</th><th></th></tr></thead><tbody>${L.map(t=>`<tr><td>${fmtDT(t.at)}</td><td><button class="lnk" data-member="${esc(t.u)}">${esc(t.name||pub(user(t.u)))}</button></td><td>${esc(KIND[t.kind]||t.kind)}<small>${esc(t.lab||'')}</small></td><td><b>${fcfa(t.amt)}</b></td><td>${t.op==='moov'?'Moov':'Airtel'}<small>${esc(telFmt(t.from))}</small></td><td><code>${esc(t.ref)}</code>${t.txref?`<small>SMS : <b>${esc(t.txref)}</b></small>`:''}</td><td>${st(t.status,ST[t.status]||t.status)}</td><td class="ra">${t.status==='pending'?`<button class="btn sm pri" data-tact="ok" data-id="${esc(t.id)}">Valider</button><button class="btn sm" data-tact="no" data-id="${esc(t.id)}">Refuser</button>`:''}</td></tr>`).join('')||'<tr><td colspan="8" class="note">Aucun paiement.</td></tr>'}</tbody></table></div>`;
}

/* ---------- 9. Mises en relation ---------- */
function provList(item){const uu=D.users.filter(u=>u.role==='provider'&&u.offers&&u.offers[item]).map(u=>({id:u.id,n:pub(u),p:u.offers[item],user:1}));return [...uu,...PROVIDERS.filter(p=>p.offers[item]).map(p=>({id:p.id,n:p.n+' (exemple)',p:p.offers[item]}))]}
function svc(){
 const open=['payee','a_verifier','en_cours'];
 const L=D.sreq.filter(r=>svcF==='all'||(svcF==='open'?open.includes(r.status):svcF==='done'?['mis_en_relation','terminee'].includes(r.status):r.status===svcF)).sort((a,b)=>b.at-a.at);
 $('#sec').innerHTML=`<div class="chips lchips">${[['open','À traiter'],['attente_paiement','Frais non payés'],['done','Mis en relation / terminées'],['annulee','Annulées'],['all','Toutes']].map(([k,l])=>`<button class="chip${svcF===k?' on':''}" data-svcf="${k}">${l}</button>`).join('')}</div>
 <div class="slist">${L.map(sreqCard).join('')||'<p class="empty" style="margin:0">Aucune demande.</p>'}</div>`;
}
function sreqCard(r){
 const it=svcItem(r.item)||{n:r.item,u:''},cl=user(r.u),cc=contact(r.u),pv=r.pv?user(r.pv):null,pc=pv?contact(pv.id):{};
 const msgC=`Bonjour ${cc.full||r.uname}, ici Gabao Movies. Suite à votre demande « ${it.n} » du ${fmtD(r.date)} à ${r.city}, nous vous mettons en relation avec ${r.pvName||'notre prestataire'}.`;
 const msgP=`Bonjour ${pc.full||r.pvName||''}, ici Gabao Movies. Nous avons une demande « ${it.n} » le ${fmtD(r.date)} à ${r.city}${r.place?' ('+r.place+')':''}${r.guests?', '+r.guests+' personnes':''}. Détails : ${r.details||'—'}.`;
 return `<article class="sitem glass" id="sr-${esc(r.id)}"><header><div><span class="kick">${r.cat==='choreo'?'💃 Chorégraphie':'🎤 Événementiel'}</span><h3>${esc(it.n)}</h3><small class="note">Demande du ${fmtDT(r.at)} · frais ${fcfa(r.fee)}</small></div>
  <label class="sel">Statut<select data-sr="status" data-id="${esc(r.id)}">${SR.map(([k,l])=>`<option value="${k}"${r.status===k?' selected':''}>${l}</option>`).join('')}</select></label></header>
 <div class="sgrid2"><div><p class="slab">Client</p><b>${esc(cc.full||r.uname)}</b><small>${esc(pub(cl))}</small><p>📞 ${esc(telFmt(r.phone||cc.phone))}${cc.email?'<br>✉️ '+esc(cc.email):''}</p><a class="btn sm" href="${esc(waLink(r.phone||cc.phone,msgC))}" target="_blank" rel="noopener">WhatsApp client</a></div>
  <div><p class="slab">Événement</p><b>${fmtD(r.date)} ${r.date?new Date(r.date).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):''}</b><small>${esc([r.city,r.place].filter(Boolean).join(' · '))}${r.guests?' · '+r.guests+' pers.':''}</small><p>${esc(r.details||'—')}</p></div>
  <div><p class="slab">Prestataire</p><select data-sr="pv" data-id="${esc(r.id)}"><option value="">— Choisir —</option>${provList(r.item).map(p=>`<option value="${esc(p.id)}"${r.pv===p.id?' selected':''}>${esc(p.n)} · ${fcfa(p.p)}</option>`).join('')}</select>
   ${pv?`<p>${esc(pc.full||pub(pv))}<br>📞 ${esc(telFmt(pc.phone))}${pc.email?'<br>✉️ '+esc(pc.email):''}</p><a class="btn sm" href="${esc(waLink(pc.wa||pc.phone,msgP))}" target="_blank" rel="noopener">WhatsApp prestataire</a>`:r.pv?`<p class="note">Prestataire d'exemple (pas de coordonnées).</p>`:''}</div></div>
 <label class="flab" style="margin-top:10px">Suivi interne<textarea data-sr="note" data-id="${esc(r.id)}" placeholder="Appel effectué, devis, date confirmée…">${esc(r.note||'')}</textarea></label></article>`;
}

/* ---------- 10. Radios ---------- */
let testA=null;
function radios(){
 const R=D.users.filter(u=>u.role==='radio');
 $('#sec').innerHTML=`<div class="radios">${R.map(u=>{const c=contact(u.id);return `<article class="radio glass"><div class="rlogo" style="--rc:#ff9a3a">${u.logo||u.photo?`<img src="${esc(u.logo||u.photo)}" alt="">`:`<span>${esc(initials(pub(u)))}</span>`}</div><div class="rinfo"><b>${esc(pub(u))}</b><small>FM ${esc((u.radio||{}).f||'—')} · ${esc(u.city||'')}</small><p>${esc(c.full||'')} · ${esc(telFmt(c.phone))}</p><p class="note" style="word-break:break-all">${esc((u.radio||{}).stream||'Flux non renseigné')}</p>${u.paid?st('ok','Visible'):st('pending','Non activée')}</div><div style="display:grid;gap:6px">${(u.radio||{}).stream?`<button class="btn sm" data-rtest="${esc(u.radio.stream)}">▶ Tester</button>`:''}<button class="btn sm" data-member="${esc(u.id)}">Fiche</button></div></article>`}).join('')||'<p class="empty" style="margin:0">Aucune radio inscrite. Les radios d’exemple du site sont dans js/data.js (GM.RADIOS).</p>'}</div>`;
}

/* ---------- 11. Chat ---------- */
let chatQ='';
function chat(){
 const L=D.chat.filter(m=>!chatQ||(m.txt+' '+m.name).toLowerCase().includes(chatQ.toLowerCase())).sort((a,b)=>b.at-a.at).slice(0,300);
 const room=r=>r.startsWith('dm:')?'Privé · '+r.slice(3).split(':').map(id=>pub(user(id))).join(' ↔ '):({general:'Général',cinema:'Cinéma',musique:'Musique',arts:'Arts',services:'Événements'}[r]||r);
 $('#sec').innerHTML=`<div class="tools glass"><label class="sbox"><input id="chatQ" type="search" placeholder="Rechercher dans les messages…" value="${esc(chatQ)}"></label></div><p class="note">Les numéros et e-mails sont masqués automatiquement à l'envoi. Supprimez ici tout message abusif.</p>
 <div class="tbl glass"><table><thead><tr><th>Date</th><th>Salon</th><th>Auteur</th><th>Message</th><th></th></tr></thead><tbody>${L.map(m=>`<tr><td>${fmtDT(m.at)}</td><td>${esc(room(m.room))}</td><td><button class="lnk" data-member="${esc(m.u)}">${esc(m.name)}</button></td><td style="max-width:420px">${esc(m.txt)}</td><td class="ra"><button class="btn sm" data-cdel="${esc(m.id)}">Supprimer</button></td></tr>`).join('')||'<tr><td colspan="5" class="note">Aucun message.</td></tr>'}</tbody></table></div>`;
}

/* ---------- 12. Partenaires ---------- */
function partners(){
 const T={sponsor:'Sponsor',tv:'Chaîne TV',prod:'Producteur',inst:'Institution',city:'Mairie',pay:'Opérateur de paiement',actor:'Acteur/Actrice',artist:'Artiste'};
 $('#sec').innerHTML=`<h2 class="ttl">Demandes reçues</h2><div class="list">${D.preq.sort((a,b)=>b.at-a.at).map(p=>`<div class="li"><div class="tx"><b>${esc(p.org)}</b> · ${esc(T[p.type]||p.type)}<small>${fmtDT(p.at)} · 📞 ${esc(p.tel)}</small><small>${esc(p.msg||'')}</small></div>${p.status==='new'?st('pending','Nouvelle'):st('ok','Traitée')}<button class="btn sm" data-pdone="${esc(p.id)}">${p.status==='new'?'Marquer traitée':'Rouvrir'}</button></div>`).join('')||'<p class="note">Aucune demande.</p>'}</div>
 <h2 class="ttl" style="margin-top:20px">Partenaires institutionnels</h2><p class="note">Statut modifiable dans <code>js/data.js</code> › <code>GM.PARTNERS</code> (signed: true quand la convention est signée).</p>
 <div class="list">${[PARTNERS.main,...PARTNERS.cities].map(p=>`<div class="li"><div class="tx"><b>${esc(p.n)}</b><small>${esc(p.p||'Partenaire principal')}</small></div>${p.signed?st('ok','Signé'):st('pending','En cours')}</div>`).join('')}</div>`;
}

/* ---------- 13. Réglages ---------- */
function settings(){
 $('#sec').innerHTML=`<div class="dgrid">
 <section class="glass panel"><h2 class="ttl">Modération</h2><label class="chk"><input type="checkbox" data-act="moderation"${(D.settings.moderation??CONFIG.moderation)?' checked':''}> <span>Valider chaque vidéo avant sa mise en ligne</span></label></section>
 <section class="glass panel"><h2 class="ttl">Tarifs (js/config.js)</h2><dl class="kv"><dt>Inscription internaute</dt><dd>${F.signupViewer?fcfa(F.signupViewer):'Gratuite'}</dd><dt>Inscription pro</dt><dd>${fcfa(F.signupPro)}</dd><dt>Publication</dt><dd>${fcfa(F.publish)} / vidéo</dd><dt>Commission ventes</dt><dd>${F.commission} %</dd><dt>Mise en relation</dt><dd>${F.servicePct} % (min. ${fcfa(F.serviceMin)}) · auto ${fcfa(F.serviceAuto)}</dd><dt>Compte marchand</dt><dd>Airtel ${esc(CONFIG.pay.airtelShow)}</dd></dl></section>
 <section class="glass panel"><h2 class="ttl">Sauvegarde</h2><p class="note">Mode ${DB.on?'Supabase (données en base)':'démonstration : les données sont dans ce navigateur. Exportez-les régulièrement.'}</p><div class="acts"><button class="btn" data-act="export">Exporter tout (JSON)</button><label class="btn">Importer<input type="file" accept="application/json" id="imp" hidden></label></div></section>
 <section class="glass panel"><h2 class="ttl">Données de démonstration</h2><p class="note">Ajoute 16 membres fictifs, des paiements, des demandes et des messages pour présenter le back-office.</p><div class="acts"><button class="btn pri" data-act="seed">Générer</button><button class="btn" data-act="unseed">Effacer la démo</button></div></section>
 </div>`;
}
function exportAll(){const o={};Object.keys(localStorage).filter(k=>k.startsWith('gm_')).forEach(k=>o[k]=localStorage.getItem(k));const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));a.download='gabao-movies-sauvegarde-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();setTimeout(()=>a.remove(),500)}
function seed(){
 const N=[['Prisca Ndong','viewer'],['Armel Mba','viewer'],['Ruth Mintsa','viewer'],['Kévin Obiang','viewer'],['Sandra Koumba','filmmaker','Koumba Films'],['Yves Moussavou','filmmaker','Estuaire Vision'],['Mélissa Oyane','artist','Méli O.','chanteur'],['Steeve Ella','artist','Steevy','auteur_compositeur'],['Nadia Bongo','artist','Nadia Déco','arts_deco','decoration'],['Ludovic Nzé','channel','Ogooué Prime TV'],['Carine Ekomie','channel','Libreville Stories'],['Patrick Mengue','radio','Radio Akanda FM'],['Hervé Ondo','provider','DJ Hervé Prestige','','', 'event',{dj:100000,sono:60000}],['Joëlle Mavoungou','provider','Joëlle Danse','','','choreo',{dance_wed:20000,dance_lesson:12000}],['Marc Allogho','provider','Allogho Events','','','event',{mc:120000,deco_int:200000}],['Diane Nguema','viewer']];
 const now=Date.now(),U=[],C=[];
 N.forEach(([full,role,pubn,sub,art,cat,offers],i)=>{const id='demo'+i;const at=now-Math.round((i*1.7+Math.random())*DAY);const prov=PROVINCES[i%9];
  U.push({id,demo:1,name:role==='viewer'?full.split(' ')[0]+' '+full.split(' ')[1][0]+'.':pubn,role,sub:sub||'',art:art||'',chan:pubn||'',city:prov[1],prov:prov[0],photo:'',logo:'',bio:role==='viewer'?'':'Profil de démonstration.',cat:cat||'',offers,radio:role==='radio'?{f:'99.'+i,stream:'',g:'Musique gabonaise'}:undefined,paid:role==='viewer'||i%5!==3,at});
  C.push({id,demo:1,full,phone:'07'+String(4000000+i*1111).padStart(7,'0'),wa:'',email:full.toLowerCase().normalize('NFD').replace(/[^\w ]/g,'').replace(' ','.')+'@exemple.ga',prov:prov[0],city:prov[1],at})});
 const users=[...LS.get('users',[]).filter(u=>!u.demo),...U],contacts=[...LS.get('contacts',[]).filter(c=>!c.demo),...C];
 const tx=LS.get('tx',[]).filter(t=>!t.demo),kinds=[['item',1500],['pass',5000],['publish',5150],['signup',1000],['service',12000],['item',2000],['item',2500]];
 for(let i=0;i<34;i++){const [k,a]=kinds[i%kinds.length];const u=U[i%U.length];const at=now-Math.round(Math.random()*29*DAY);tx.push({id:'dtx'+i,demo:1,ref:'GM-D'+i,u:u.id,name:u.name,amt:a,op:i%4?'airtel':'moov',kind:k,target:'',lab:KIND[k],at,vat:at,status:i<3?'pending':i===3?'rejected':'ok',mode:i<3?'manual':'push',from:C[i%C.length].phone,txref:i<3?'CI'+(251200+i)+'.0930.A'+(4410+i):''})}
 const sreq=[...LS.get('sreq',[]).filter(r=>!r.demo),{id:'dsr1',demo:1,u:'demo0',uname:'Prisca N.',item:'dance_wed',cat:'choreo',pv:'demo13',pvName:'Joëlle Danse',price:20000,fee:2000,date:now+12*DAY,city:'Libreville',place:'Salle des fêtes de Nzeng-Ayong',guests:180,details:'Ouverture de bal en rock, 4 séances avant le mariage.',phone:C[0].phone,status:'payee',at:now-DAY},
  {id:'dsr2',demo:1,u:'demo1',uname:'Armel M.',item:'sono',cat:'event',pv:'',pvName:'',price:0,fee:F.serviceAuto,date:now+20*DAY,city:'Franceville',place:'',guests:300,details:'Concert en plein air, besoin de sono + DJ.',phone:C[1].phone,status:'en_cours',at:now-3*DAY},
  {id:'dsr3',demo:1,u:'demo7',uname:'Steevy',item:'dancers',cat:'choreo',pv:'pv7',pvName:'Ballet Akébé',price:35000,fee:3500,date:now+6*DAY,city:'Libreville',place:'Studio',guests:0,details:'6 danseurs pour le clip de mon prochain single.',phone:C[7].phone,status:'a_verifier',at:now-2*36e5}];
 const chat=[...LS.get('chat',[]).filter(m=>!m.demo),...['Bienvenue sur Gabao Movies !','Qui tourne à Port-Gentil ce mois-ci ?','Mon nouveau clip sort vendredi 🔥','Je cherche un monteur pour un court-métrage.'].map((t,i)=>({id:'dm'+i,demo:1,room:['general','cinema','musique','cinema'][i],u:U[[4,9,7,5][i]].id,name:U[[4,9,7,5][i]].name,txt:t,at:now-(4-i)*36e5}))];
 const ups=[...LS.get('ups',[]).filter(v=>!v.demo),{id:'dup1',demo:1,t:'Les Ombres de Makokou',k:'film',g:'Drame',s:'Un instituteur affronte le silence d’un village.',price:2000,adult:true,owner:'demo4',ownerName:'Koumba Films',status:'attente',feePaid:true,at:now-5*36e5,y:2026,pal:['#24512c','#061209','#fcd116'],m:'foret',sales:0},
  {id:'dup2',demo:1,t:'Akanda Groove',k:'clip',g:'Afro-pop',s:'Clip officiel.',price:0,owner:'demo7',ownerName:'Steevy',status:'publie',feePaid:true,at:now-4*DAY,y:2026,pal:['#5b0b3f','#12020c','#fcd116'],m:'clip',sales:0}];
 LS.set('users',users);LS.set('contacts',contacts);LS.set('tx',tx);LS.set('sreq',sreq);LS.set('chat',chat);LS.set('ups',ups);LS.set('preq',[...LS.get('preq',[]).filter(p=>!p.demo),{id:'dpr1',demo:1,org:'Mairie de Lambaréné',tel:'074000099',type:'city',msg:'Projection en plein air pour la fête de la ville.',at:now-DAY,status:'new'}]);
 DB.rights();toast('Données de démonstration ajoutées.');go(sec==='settings'?'dash':sec);
}
function unseed(){['users','contacts','tx','sreq','chat','ups','preq'].forEach(k=>LS.set(k,LS.get(k,[]).filter(x=>!x.demo&&!String(x.id).startsWith('demo'))));DB.rights();toast('Données de démonstration effacées.');go(sec)}

/* ---------- 14. Événements ---------- */
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='fGate')gateSubmit(Object.fromEntries(new FormData(e.target)))});
document.addEventListener('click',e=>{
 const t=e.target;let b;
 if(t.id==='ovl'||t.closest('[data-close]')){close();return}
 if((b=t.closest('[data-sec]'))){e.preventDefault();go(b.dataset.sec);if(innerWidth<900)$('#side').classList.remove('open');return}
 if((b=t.closest('[data-member]'))){memberSheet(b.dataset.member);return}
 if(t.closest('[data-tflip]')){flip(t.closest('.tcard'),false);return}
 if((b=t.closest('[data-sreq]'))){close();if(sec!=='svc'){svcF='all';go('svc')}setTimeout(()=>{const el=$('#sr-'+CSS.escape(b.dataset.sreq));if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('hl')}},80);return}
 if((b=t.closest('.mcard'))&&!t.closest('a,button.btn')){flip(b);return}
 if((b=t.closest('[data-memf]'))){memF=b.dataset.memf;members();return}
 if((b=t.closest('[data-payf]'))){payF=b.dataset.payf;pays();return}
 if((b=t.closest('[data-pubf]'))){pubF=b.dataset.pubf;pubs();return}
 if((b=t.closest('[data-svcf]'))){svcF=b.dataset.svcf;svc();return}
 if((b=t.closest('[data-tact]'))){const x=D.tx.find(y=>y.id===b.dataset.id);if(!x)return;if(b.dataset.tact==='ok'){GM.applyTx(x);toast('Paiement validé : accès débloqué.')}else{const why=prompt('Motif du refus (facultatif) :')||'';GM.rejectTx(x,why);toast('Paiement refusé.')}load();nav();pays();return}
 if((b=t.closest('[data-vact]'))){const v=D.ups.find(y=>y.id===b.dataset.id);if(!v)return;const a=b.dataset.vact;
  if(a==='del'){if(!confirm('Supprimer définitivement « '+v.t+' » ?'))return;DB.del('ups',v.id);load()}else if(a==='adult'){v.adult=!(v.adult||v.price);save('ups',v)}else{v.status=a;save('ups',v)}nav();pubs();return}
 if((b=t.closest('[data-mact]'))&&b.tagName==='BUTTON'){const u=user(b.dataset.id);if(!u)return;if(b.dataset.mact==='paid')u.paid=!u.paid;if(b.dataset.mact==='block'){if(u.id===PRIM){toast('Le compte administrateur principal est protégé : il ne peut pas être bloqué.');return}u.blocked=!u.blocked}save('users',u);memberSheet(u.id);if(sec==='members')members();return}
 if((b=t.closest('[data-cdel]'))){DB.del('chat',b.dataset.cdel);load();chat();return}
 if((b=t.closest('[data-pdone]'))){const p=D.preq.find(x=>x.id===b.dataset.pdone);p.status=p.status==='new'?'done':'new';save('preq',p);nav();partners();return}
 if((b=t.closest('[data-copy]'))){navigator.clipboard?.writeText(b.dataset.copy).then(()=>toast('Coordonnées copiées.'));return}
 if((b=t.closest('[data-rtest]'))){if(testA){testA.pause();testA=null;toast('Test arrêté.');return}testA=new Audio(b.dataset.rtest);testA.play().then(()=>toast('Lecture du flux…')).catch(()=>toast('Flux illisible.'));return}
 if((b=t.closest('[data-act]'))&&b.tagName==='BUTTON'){const a=b.dataset.act;if(a==='seed')seed();if(a==='unseed'&&confirm('Effacer toutes les données de démonstration ?'))unseed();if(a==='export')exportAll();
  if(a==='csvMembers')csv('membres-gabao-movies.csv',[['Nom complet','Nom public','Type','Téléphone','WhatsApp','E-mail','Province','Ville','Inscrit le','Compte pro activé'],...D.users.map(u=>{const c=contact(u.id);return [c.full,pub(u),roleTxt(u),telFmt(c.phone),telFmt(c.wa),c.email,c.prov,c.city,fmtD(u.at),!isPro(u)?'':u.paid?'oui':'non']})]);
  if(a==='csvPays')csv('paiements-gabao-movies.csv',[['Date','Membre','Objet','Libellé','Montant','Opérateur','Numéro','Référence','Référence SMS','Statut'],...D.tx.map(t=>[fmtDT(t.at),t.name,KIND[t.kind]||t.kind,t.lab,t.amt,t.op,t.from,t.ref,t.txref,ST[t.status]||t.status])]);return}
 if(t.closest('#menuBtn')){$('#side').classList.toggle('open');return}
 if(t.id==='bOut'){sessionStorage.removeItem(SKEY);DB.signOut();location.reload()}
});
document.addEventListener('change',async e=>{
 const t=e.target;
 if(t.dataset.act==='moderation'){const s={...DB.settings(),moderation:t.checked};await DB.setSettings(s);load();toast(t.checked?'Validation des vidéos activée.':'Mise en ligne directe activée.');return}
 if(t.dataset.mact==='role'){const u=user(t.dataset.id),to=t.value,was=u.role==='admin';
  if(u.id===PRIM){toast('Le compte administrateur principal est protégé : son type ne peut pas être modifié.');memberSheet(u.id);return}
  if(to==='admin'&&!was&&!confirm(`Donner les droits d'administrateur à « ${pub(u)} » ?\n\nCette personne pourra voir toutes les coordonnées, les paiements et les messages, et gérer les membres.`)){memberSheet(u.id);return}
  if((to==='admin')!==was){const r=await DB.setAdmin(u.id,to==='admin');if(!r.ok){toast(r.msg);memberSheet(u.id);return}if(to==='admin')ADM.add(u.id);else ADM.delete(u.id)}
  u.role=to;if(to==='admin')u.paid=true;save('users',u);toast(to==='admin'?'Ce membre est maintenant administrateur.':was?'Droits d\'administrateur retirés.':'Type de compte modifié.');memberSheet(u.id);if(sec==='members')members();return}
 if(t.dataset.sr){const r=D.sreq.find(x=>x.id===t.dataset.id);if(!r)return;if(t.dataset.sr==='pv'){r.pv=t.value;const p=provList(r.item).find(x=>x.id===t.value);r.pvName=p?p.n.replace(' (exemple)',''):'';r.price=p?p.p:0;if(r.status==='payee')r.status='en_cours'}else r[t.dataset.sr]=t.value;save('sreq',r);nav();if(t.dataset.sr!=='note')svc();else toast('Suivi enregistré.');return}
 if(t.id==='mNote'){const c={...contact(t.dataset.id),id:t.dataset.id,note:t.value};DB.put('contacts',c);load();toast('Note enregistrée.');return}
 if(t.id==='imp'&&t.files[0]){const o=JSON.parse(await t.files[0].text());if(!confirm('Remplacer les données de ce navigateur par la sauvegarde ?'))return;Object.entries(o).forEach(([k,v])=>localStorage.setItem(k,v));toast('Sauvegarde importée.');load();go('dash')}
});
document.addEventListener('input',e=>{if(e.target.id==='memQ'){memQ=e.target.value;const p=e.target.selectionStart;members();const q=$('#memQ');q.focus();q.setSelectionRange(p,p)}if(e.target.id==='chatQ'){chatQ=e.target.value;chat();const q=$('#chatQ');q.focus()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#ovl'))close();else{const f=$('.tcard.flip');if(f)flip(f,false)}}});
['users','contacts','tx','sreq','chat','ups','preq'].forEach(k=>DB.sub(k,()=>{if(!$('#app').classList.contains('hide')&&!$('#ovl')&&!document.activeElement.matches('input,textarea,select')){load();nav();if(['dash','members','pays','svc','pubs','chat'].includes(sec))go(sec)}}));

/* ---------- 15. Démarrage ---------- */
function tick(){const d=new Date(),tz={timeZone:'Africa/Libreville'};$('#aClock').textContent=d.toLocaleTimeString('fr-FR',{...tz,hour:'2-digit',minute:'2-digit',second:'2-digit'});$('#aDate').textContent=d.toLocaleDateString('fr-FR',{...tz,weekday:'short',day:'numeric',month:'short',year:'numeric'})+' · Libreville'}
async function start(){
 if(DB.on){await Promise.all(['users','contacts','ups','tx','sreq','chat','preq'].map(k=>DB.pull(k)));await DB.pullSettings();DB.rights();{const A=await DB.admins();ADM=new Set(A.map(a=>a.id));PRIM=(A.find(a=>a.primary)||{}).id||null}}
 $('#gate').classList.add('hide');$('#app').classList.remove('hide');
 $('#modeNote').textContent=DB.on?'Connecté à Supabase':'Mode démonstration (données de ce navigateur)';
 const mb=document.createElement('button');mb.id='menuBtn';mb.className='btn sm menu-adm';mb.textContent='☰ Menu';$('.ahead').prepend(mb);
 load();const h=location.hash.slice(1);go(SECS.some(s=>s[0]===h)?h:'dash');tick();setInterval(tick,1000);
}
/* Avec Supabase, l'accès se décide UNIQUEMENT sur la réponse du serveur (compte administrateur), jamais sur une marque gardée dans le navigateur.
   Un administrateur déjà connecté sur le site entre directement ; tout autre visiteur voit la porte de connexion. */
DB.init().then(async()=>{
 if(DB.on){if(await DB.isAdmin())start();else gate();return}
 if(sessionStorage.getItem(SKEY))start();else gate();
});
}
