/* Gabao Movies — logique de l'application
   Développé par Lionel Concept
   Sommaire : 1 Outils · 2 État · 3 Affiches et portraits dessinés · 4 Composants · 5 Aperçu 30 s
              6 Accueil + Hub · 7 Médiathèque · 8 Calendrier · 9 Talents · 10 Actualités / Partenaires
              11 Navigation · 12 Fiches · 13 Paiement · 14 Lecteur · 15 Recherche · 16 Comptes / Publication
              17 Événements · 18 Effets · 19 Démarrage
              20 Services · 21 Radio · 22 Chat · 23 Âge 18+ (v3) */
'use strict';
{
/* ---------- 1. Outils ---------- */
const {CHANNELS,CATALOG,TALENTS,RELEASES,AWARDS,PAPARAZZI,NEWS,PASS,I18N,GENRES_EN,ARTS,ARTIST_TYPES,PROVINCES,SERVICES,PROVIDERS,RADIOS,PARTNERS,CONFIG,DB}=GM;
const FEES=CONFIG.fees,PAYNUM=CONFIG.pay;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mem={};
const store={get(k,d){try{const v=localStorage.getItem('gm_'+k);return v?JSON.parse(v):d}catch(e){return k in mem?mem[k]:d}},set(k,v){mem[k]=v;try{localStorage.setItem('gm_'+k,JSON.stringify(v))}catch(e){}}};
let lang=store.get('lang','fr');
const LOC=()=>lang==='en'?'en-GB':'fr-FR';
const T=(k,v)=>{let s=(I18N[lang]&&I18N[lang][k])??I18N.fr[k]??k;if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s};
const num=n=>Number(n).toLocaleString(LOC());
const fcfa=n=>num(n)+' FCFA';
const kfmt=n=>n>=1e6?(n/1e6).toLocaleString(LOC(),{maximumFractionDigits:1})+' M':n>=1e3?(n/1e3).toLocaleString(LOC(),{maximumFractionDigits:1})+' k':String(n);
const syn=it=>(lang==='en'&&it.s_en)||it.s||'';
const gen=g=>lang==='en'?(GENRES_EN[g]||g):g;
const dur=d=>lang==='en'?String(d||'').replace('épisodes','episodes'):d;
const artL=k=>{const a=ARTS.find(x=>x[0]===k);return a?(lang==='en'?a[2]:a[1]):''};
const atypeL=k=>{const a=ARTIST_TYPES.find(x=>x[0]===k);return a?(lang==='en'?a[2]:a[1]):''};
const role=t=>t.role==='art'?(artL(t.sub)||T('role_art')):T('role_'+t.role);
const bio=t=>(lang==='en'&&t.bio_en)||t.bio;
const DAY=864e5;
const sod=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
const dkey=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const fmtD=(t,o)=>new Date(t).toLocaleDateString(LOC(),o);
const fmtT=t=>new Date(t).toLocaleTimeString(LOC(),{hour:'2-digit',minute:'2-digit'});
const until=t=>{const n=Math.round((sod(t)-sod(Date.now()))/DAY);return n<0?T('released'):n===0?T('today_l'):n===1?T('tomorrow'):T('in_days',{n})};
const mins=d=>{d=String(d||'');let m;if((m=d.match(/(\d+)\s*h\s*(\d+)?/)))return +m[1]*60+(+m[2]||0);if((m=d.match(/(\d+)\s*épisodes?/)))return +m[1]*45;if((m=d.match(/(\d+)\s*min/)))return +m[1];return 0};
const fine=matchMedia('(hover:hover) and (pointer:fine)');
const lockScroll=on=>{document.body.style.overflow=on?'hidden':''};

/* ---------- 2. État ---------- */
let users,sid,buys,passes,ups,views,favs,rems,sreq,chat,settings;
function reload(){users=store.get('users',[]);sid=store.get('sid',null);buys=store.get('buys',{});passes=store.get('passes',{});ups=store.get('ups',[]);views=store.get('views',{});favs=store.get('favs',[]);rems=store.get('rem',[]);sreq=store.get('sreq',[]);chat=store.get('chat',[]);settings=store.get('settings',{})}
reload();
/* Migration v2 → v3 : les coordonnées quittent le profil public (clé privée « contacts ») */
(()=>{let ch=false;if(store.get('v3',0)<1){store.set('buys0',buys);store.set('passes0',passes);store.set('tx',store.get('tx',[]).map(t=>({id:t.id||'tx'+t.at,status:'ok',kind:'old',...t})));store.set('v3',1)}const ct=store.get('contacts',[]),au=store.get('auth',[]);
 users.forEach(u=>{if(u.phone){if(!ct.some(c=>c.id===u.id))ct.push({id:u.id,full:u.name,phone:u.phone});if(!au.some(a=>a.id===u.id))au.push({id:u.id,phone:u.phone,pw:u.pw});delete u.phone;delete u.pw;ch=true}
  if(u.role==='viewer'||u.role==='filmmaker'||u.role==='channel'){if(u.paid===undefined){u.paid=true;ch=true}}
  if(!u.at){u.at=+u.id.slice(1)||Date.now();ch=true}});
 ups.forEach(v=>{if(!v.status){v.status='publie';ch=true}});
 if(ch){store.set('users',users);store.set('contacts',ct);store.set('auth',au);store.set('ups',ups)}})();
const blobs={};
let filt='all',hubTab='cal',hubMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);
let libTab='catalog',libK='all',libSort='pop',libView=store.get('libView','grid');
let agMonth=new Date(hubMonth),agSel=null,agK='all',talK='all';
const me=()=>users.find(u=>u.id===sid)||null;
const isPro=u=>u&&u.role!=='viewer';
const isCreator=u=>u&&['filmmaker','artist','channel','admin'].includes(u.role);
const active=u=>u&&(u.role==='viewer'||u.paid);
const live=v=>v.status==='publie';
const moder=()=>settings.moderation??CONFIG.moderation;
const all=()=>[...ups.filter(live).map(u=>({...u,mine:1})),...CATALOG];
const adult=it=>!!(it&&(it.price||it.adult));
const roleName=u=>u?({admin:'Admin',viewer:T('a_viewer'),filmmaker:T('a_maker'),artist:T('a_artist'),channel:T('a_chan'),radio:T('a_radio'),provider:T('a_provider')}[u.role]||'')+(u.role==='artist'&&u.sub?' · '+atypeL(u.sub)+(u.art?' ('+artL(u.art)+')':''):''):'';
const pubName=u=>u?(u.chan||u.name):'';
const find=id=>all().find(i=>i.id===id)||ups.find(v=>v.id===id&&me()&&v.owner===me().id);
const tal=id=>TALENTS.find(t=>t.id===id);
const byFol=(a,b)=>(b.fol||0)-(a.fol||0)||a.n.localeCompare(b.n);
const hasPass=u=>u&&passes[u.id]&&passes[u.id]>Date.now();
const owns=(u,it)=>!it.price||(u&&(hasPass(u)||(buys[u.id]||[]).includes(it.id)||it.owner===u.id));
const vCount=it=>(it.v||0)+(views[it.id]||0);
const sCount=it=>(it.sl||0)+(it.sales||0);
const releases=()=>[...RELEASES,...ups.filter(u=>u.rel).map(u=>({id:'u'+u.id,at:u.rel,k:u.k==='court'?'film':u.k,t:u.t,ref:u.id,m:u.m,pal:u.pal,by:u.ownerName}))].sort((a,b)=>a.at-b.at);
/* Chaînes : celles du catalogue + les comptes « Chaîne » activés + les créateurs qui ont publié */
const CH_COL=['#00a65a','#3a75c4','#b5651d','#8e3b8a','#d4a106','#2c7a6b','#e4002b','#0e7c9e'];
function chanList(){
 const uc=users.filter(u=>active(u)&&(u.role==='channel'||(isCreator(u)&&ups.some(v=>v.owner===u.id&&live(v))))).map((u,i)=>({id:u.id,n:pubName(u),c:CH_COL[i%CH_COL.length],img:u.logo||u.photo||'',user:1,isNew:Date.now()-(u.at||0)<7*DAY}));
 return [...uc,...CHANNELS];
}
/* Logo : liste d'images essayées dans l'ordre (fichier local, puis adresse officielle) ; sinon initiales */
const logoList=c=>c.logos&&c.logos.length?c.logos:(c.img?[c.img]:[]);
const logoImg=(c,st)=>{const L=logoList(c);return L.length?`<img src="${esc(L[0])}" data-fb="${esc(L.slice(1).join('|'))}" data-ini="${esc(initials(c.n))}" alt="" loading="lazy" style="${st}">`:''};
document.addEventListener('error',e=>{const i=e.target;if(!i||i.tagName!=='IMG'||i.dataset.fb===undefined)return;const n=i.dataset.fb.split('|').filter(Boolean);if(n.length){i.dataset.fb=n.slice(1).join('|');i.src=n[0]}else{const s=document.createElement('span');s.textContent=i.dataset.ini||'';s.style.cssText='color:#0a2a4a;font:700 1.1em Anton,Impact,sans-serif;letter-spacing:.5px';i.replaceWith(s)}},true);
const chName=id=>(chanList().find(c=>c.id===id)||{}).n||'';

/* ---------- 3. Affiches, portraits et photos dessinés (remplacés par img quand disponible) ---------- */
let uidN=0;
function art(it,w=300,h=450){
 const [a,b,c]=it.pal||['#0b3d24','#02160d','#fcd116'];const uid='a'+(uidN++);let mot='';
 const base=h*.72;
 if(it.m==='foret'){for(let i=0;i<14;i++){const x=i*w/12-10,th=h*(.18+((i*37)%10)/40);mot+=`<path d="M${x} ${h} L${x+w/14} ${base-th+h*.2} L${x+w/7} ${h}Z" fill="#000" opacity="${.55+(i%3)*.15}"/>`}}
 else if(it.m==='ocean'){for(let i=0;i<4;i++){const y=base+i*h*.07;mot+=`<path d="M0 ${y} Q${w*.25} ${y-14} ${w*.5} ${y} T${w} ${y} V${h} H0Z" fill="${i%2?'#000':b}" opacity="${.35+i*.15}"/>`}}
 else if(it.m==='ville'){for(let i=0;i<10;i++){const bw=w/9,bh=h*(.15+((i*53)%9)/30),x=i*bw-6;mot+=`<rect x="${x}" y="${h-bh}" width="${bw-4}" height="${bh}" fill="#000" opacity=".8"/>`;for(let j=0;j<4;j++)mot+=`<rect x="${x+6+(j%2)*bw/2.6}" y="${h-bh+10+Math.floor(j/2)*18}" width="5" height="7" fill="${c}" opacity=".8"/>`}}
 else if(it.m==='clip'){const r=Math.min(w,h)*.27,cx=w*.3,cy=h*.42;mot=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#000" opacity=".8"/>${[.85,.7,.55].map(k=>`<circle cx="${cx}" cy="${cy}" r="${r*k}" fill="none" stroke="#fff" stroke-opacity=".12"/>`).join('')}<circle cx="${cx}" cy="${cy}" r="${r*.28}" fill="${c}"/><circle cx="${cx}" cy="${cy}" r="${r*.05}" fill="#000"/>`;
  for(let i=0;i<20;i++){const bh=h*(.06+((i*37)%11)/34),x=i*w/20;mot+=`<rect x="${x+1}" y="${h-bh}" width="${w/20-3}" height="${bh}" rx="2" fill="${c}" opacity="${.45+(i%4)*.12}"/>`}}
 else{const cx=w*.5,cy=h*.42,rx=Math.min(w,h)*.22;mot=`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx*1.35}" fill="${c}" opacity=".92"/><path d="M${cx-rx*.62} ${cy-rx*.15} q${rx*.3} ${-rx*.22} ${rx*.5} 0" stroke="#111" stroke-width="5" fill="none"/><path d="M${cx+rx*.12} ${cy-rx*.15} q${rx*.3} ${-rx*.22} ${rx*.5} 0" stroke="#111" stroke-width="5" fill="none"/><path d="M${cx-rx*.22} ${cy+rx*.6} q${rx*.22} ${rx*.15} ${rx*.44} 0" stroke="#7a1f1f" stroke-width="6" fill="none"/><path d="M${cx-rx} ${cy-rx*.9} Q${cx} ${cy-rx*2} ${cx+rx} ${cy-rx*.9}" fill="#111"/><rect y="${h*.8}" width="${w}" height="${h*.2}" fill="#000" opacity=".6"/>`}
 let title='';
 if(it.t){const fs=Math.max(16,Math.min(w/9,40)),words=String(it.t).toUpperCase().split(' ');const lines=[];let cur='';
  words.forEach(x=>{if((cur+' '+x).trim().length>(w>h?22:13)){lines.push(cur.trim());cur=x}else cur+=' '+x});lines.push(cur.trim());
  const ty=h-14-(lines.length-1)*fs*1.02;
  title=lines.map((l,i)=>`<text x="${w/2}" y="${ty+i*fs*1.02}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${fs}" fill="#fff" stroke="#000" stroke-width="1" paint-order="stroke">${esc(l)}</text>`).join('')}
 return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="g${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="s${uid}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#g${uid})"/><circle cx="${w*.72}" cy="${h*.28}" r="${Math.min(w,h)*.42}" fill="url(#s${uid})"/><circle cx="${w*.72}" cy="${h*.28}" r="${Math.min(w,h)*.1}" fill="${c}"/>${mot}<rect y="${h*.6}" width="${w}" height="${h*.4}" fill="url(#g${uid})" opacity=".25"/>${title}</svg>`;
}
/* Buste stylisé (portrait d'exemple) dans un repère 300 × 400 */
function bust(t,id){
 const c=t.pal[1],a=t.pal[0],D='#050807';let back='',front='';
 if(t.hair==='afro')back=`<circle cx="150" cy="134" r="80" fill="${D}"/><path d="M212 84 A80 80 0 0 1 226 170" fill="none" stroke="${c}" stroke-width="2.5" opacity=".8"/>`;
 if(t.hair==='long'){back=`<path d="M94 150 C90 96 122 86 150 86 C180 86 212 98 206 150 L216 286 C200 280 186 270 182 258 L186 170 C168 128 132 128 114 170 L118 258 C114 270 100 280 84 286Z" fill="${D}"/>`;front=`<path d="M100 152 C100 110 125 96 150 96 C178 96 200 110 200 152 C186 124 166 116 150 116 C134 116 114 124 100 152Z" fill="${D}"/>`}
 if(t.hair==='short')front=`<path d="M98 158 C94 108 124 92 150 92 C178 92 206 108 202 158 C194 128 174 116 150 116 C126 116 106 128 98 158Z" fill="${D}"/>`;
 if(t.hair==='cap')front=`<path d="M96 150 C96 102 124 86 150 86 C178 86 204 102 204 150 C190 140 170 136 150 136 C130 136 110 140 96 150Z" fill="${a}" stroke="${c}" stroke-width="2"/><path d="M150 140 C182 136 224 142 246 152 C238 161 212 159 188 154Z" fill="${a}" stroke="${c}" stroke-width="2"/>`;
 if(t.hair==='wrap')front=`<path d="M92 152 C78 88 118 56 160 62 C206 68 226 108 208 158 C192 134 168 124 142 128 C120 132 104 140 92 152Z" fill="${c}" opacity=".88"/><ellipse cx="172" cy="64" rx="24" ry="16" fill="${c}"/><path d="M104 120 C130 100 176 98 200 124" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="4"/>`;
 const rim=`<path d="M190 122 C208 150 207 192 186 216"/><path d="M204 278 C236 298 252 340 258 400"/>`;
 return `${back}<path d="M40 400 C45 300 95 262 150 262 C205 262 255 300 260 400Z" fill="url(#${id}s)"/><rect x="128" y="205" width="44" height="66" rx="18" fill="url(#${id}s)"/><ellipse cx="150" cy="165" rx="52" ry="64" fill="url(#${id}s)"/>${front}<g fill="none" stroke="${c}" stroke-width="9" opacity=".22" stroke-linecap="round">${rim}</g><g fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round">${rim}</g>`;
}
const skin=id=>`<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22322a"/><stop offset=".55" stop-color="#0c1410"/><stop offset="1" stop-color="#06090a"/></linearGradient>`;
function face(t){
 if(t.img)return `<img src="${esc(t.img)}" alt="" loading="lazy">`;
 const [a,c]=t.pal,id='f'+(uidN++);
 if(!t.hair)return `<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="#030605"/></linearGradient></defs><rect width="300" height="400" fill="url(#${id}b)"/><circle cx="150" cy="180" r="96" fill="none" stroke="${c}" stroke-opacity=".45" stroke-width="2" stroke-dasharray="3 7"/><text x="150" y="208" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="84" fill="${c}">${esc(initials(t.n))}</text></svg>`;
 return `<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="#030605"/></linearGradient><radialGradient id="${id}h" cx=".5" cy=".4" r=".55"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>${skin(id)}<pattern id="${id}p" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" opacity=".05"/></pattern></defs><rect width="300" height="400" fill="url(#${id}b)"/><circle cx="150" cy="160" r="150" fill="url(#${id}h)"/><circle cx="150" cy="160" r="114" fill="none" stroke="${c}" stroke-opacity=".4" stroke-width="1.5" stroke-dasharray="3 7"/><circle cx="150" cy="160" r="132" fill="none" stroke="#fff" stroke-opacity=".08"/>${bust(t,id)}<rect width="300" height="400" fill="url(#${id}p)"/></svg>`;
}
/* Photo « paparazzi » dessinée */
function snap(p){
 const [a,c]=p.pal,id='p'+(uidN++),W=400,H=300;let scene='',bok='';
 for(let i=0;i<14;i++){const x=(i*71)%W,y=(i*43)%150+10,r=6+(i*13)%22;bok+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${i%3?c:'#fff'}" opacity="${.08+(i%4)*.05}"/>`}
 if(p.m==='carpet')scene=`<path d="M120 300 L170 190 L230 190 L280 300Z" fill="#a0102a" opacity=".85"/><g fill="#d4a106">${[60,330].map(x=>`<rect x="${x}" y="210" width="6" height="70" rx="3"/><circle cx="${x+3}" cy="208" r="7"/>`).join('')}</g><path d="M66 228 Q200 250 336 228" stroke="#a0102a" stroke-width="5" fill="none"/>`;
 if(p.m==='stage')scene=`${[80,200,320].map((x,i)=>`<path d="M${x} 0 L${x-60} 300 L${x+60} 300Z" fill="${i===1?'#fff':c}" opacity=".12"/>`).join('')}<rect y="262" width="${W}" height="38" fill="#000" opacity=".7"/>`;
 if(p.m==='set')scene=`<rect x="300" y="120" width="70" height="44" rx="6" fill="#000" opacity=".85"/><circle cx="318" cy="142" r="12" fill="none" stroke="${c}" stroke-width="3"/><rect x="330" y="164" width="6" height="110" fill="#000" opacity=".85"/><path d="M0 300 L60 150 L120 300Z" fill="#fff" opacity=".07"/>`;
 const ppl=p.who.map(tal).filter(Boolean);
 const figs=ppl.map((t,i)=>{const n=ppl.length,x=n===1?100:40+i*130,s=n===1?.62:.55;return `<g transform="translate(${x} ${300-400*s+8}) scale(${s})">${bust(t,id+i)}</g>`}).join('');
 const flashes=[[70,70],[330,60],[250,40]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="26" fill="#fff" opacity=".18"/><path d="M${x} ${y-24} L${x+4} ${y-4} L${x+24} ${y} L${x+4} ${y+4} L${x} ${y+24} L${x-4} ${y+4} L${x-24} ${y} L${x-4} ${y-4}Z" fill="#fff" opacity=".9"/>`).join('');
 const ts=new Date(p.at).toLocaleString(LOC(),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
 return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="#050505"/></linearGradient>${ppl.map((_,i)=>skin(id+i)).join('')}</defs><rect width="${W}" height="${H}" fill="url(#${id}b)"/>${bok}${scene}${figs}${flashes}<g fill="none" stroke="#fff" stroke-width="2" opacity=".75"><path d="M14 34 V14 H34M366 14 H386 V34M386 266 V286 H366M34 286 H14 V266"/><rect x="180" y="120" width="40" height="40" stroke="${c}"/></g><text x="20" y="280" font-family="Orbitron,monospace" font-size="12" fill="#fff" opacity=".85">● ${esc(ts)}</text><text x="380" y="30" text-anchor="end" font-family="Orbitron,monospace" font-size="11" fill="#fff" opacity=".7">ISO 3200 · f/1.8</text></svg>`;
}
const pic=(it,w,h)=>it.img?`<img src="${esc(it.img)}" alt="" loading="lazy">`:art(it,w,h);
const glow=it=>(it.pal||[])[2]||'#fcd116';

/* ---------- 4. Composants ---------- */
const tag=it=>(it.price?`<span class="tag paid">${fcfa(it.price)}</span>`:`<span class="tag free">${T('free')}</span>`)+(adult(it)?` <span class="tag t18" title="${esc(T('adult_t'))}">18+</span>`:'');
const b18=it=>adult(it)?`<span class="b18" aria-label="${esc(T('adult_t'))}">18+</span>`:'';
const ktag=k=>`<span class="tag kt k-${k}"><span class="kdot"></span> ${T('k_'+k)}</span>`;
const card=(it,wide)=>`<button class="card${wide?' wide':''}" data-open="${esc(it.id)}" aria-label="${esc(it.t)}" style="--glow:${glow(it)}">${wide?pic(it,400,250):pic(it,300,450)}${tag(it).replace(/ <span class="tag t18".*$/,'')}${it.k==='clip'?'<span class="kb">CLIP</span>':''}${b18(it)}</button>`;
const soonCard=r=>{const d=new Date(r.at);return `<button class="soon k-${r.k}" data-rel="${r.id}" style="--glow:${(r.pal||[])[2]}">${art({...r,t:''},400,250)}<span class="sd"><b>${d.getDate()}</b><small>${esc(fmtD(r.at,{month:'short'}))}</small></span><span class="cd">${esc(until(r.at))}</span><span class="sm"><b>${esc(r.t)}</b><small><span class="kdot"></span> ${T('k_'+r.k)} · ${esc(fmtT(r.at))}</small></span></button>`};
const peopleChip=(id,label)=>{const t=tal(id);return t?`<button data-talent="${t.id}"><span class="pa">${face(t)}</span>${esc(t.n)}${label?` <small>· ${esc(label)}</small>`:''}</button>`:''};
function tcard(t){
 const films=t.films.map(find).filter(Boolean);
 return `<div class="tcard rv" data-tc="${t.id}" style="--glow:${t.pal[1]}99;--tc:${t.pal[1]}"><div class="tin">
  <button class="tface tfront" aria-expanded="false" aria-label="${esc(t.n)} — ${esc(T('tap_bio'))}">${face(t)}<span class="trole">${esc(role(t))}</span><span class="tplate"><b>${esc(t.n)}</b><small>${esc(role(t))} · ${esc(t.city)}</small><span class="hint">${esc(T('tap_bio'))}</span></span></button>
  <div class="tface tback" inert><span class="r">${esc(role(t))}${t.fol?' · '+esc(T('n_fol',{n:kfmt(t.fol)})):''}</span><h3>${esc(t.n)}</h3>
   <dl><dt>${T('city')}</dt><dd>${esc(t.city)}</dd>${t.born?`<dt>${T('born')}</dt><dd>${t.born}</dd>`:''}${t.since?`<dt>${T('debut')}</dt><dd>${t.since}</dd>`:''}</dl>
   <div class="bio"><p>${esc(bio(t))}</p>${films.length?`<div class="sub">${T('filmo')}</div><div class="fl">${films.map(f=>`<button data-open="${f.id}">${esc(f.t)}</button>`).join('')}</div>`:''}${t.works&&t.works.length?`<div class="sub">${T('works')}</div><p>${t.works.map(w=>'• '+esc(w)).join('<br>')}</p>`:''}${t.awards.length?`<div class="sub">${T('awards')}</div><p>${t.awards.map(a=>'🏆 '+esc(a)).join('<br>')}</p>`:''}</div>
   <div class="ta"><button class="btn sm" data-tflip>${T('back')}</button><button class="btn sm pri" data-talent="${t.id}">${T('full_bio')}</button></div>
  </div></div></div>`;
}
function flipCard(c,on){
 on=on??!c.classList.contains('flip');c.classList.toggle('flip',on);
 const f=c.querySelector('.tfront'),b=c.querySelector('.tback');f.setAttribute('aria-expanded',on);f.inert=on;b.inert=!on;
 if(on&&!fine.matches)return;(on?b.querySelector('[data-tflip]'):f)?.focus({preventScroll:true});
}

/* ---------- 5. Aperçu 30 secondes ---------- */
const PV_LEN=30;let pvActive=null;
const ICON_PLAY='<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>',ICON_PAUSE='<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
class Preview{
 constructor(root){this.root=root;this.t=0;this.on=false;
  root.addEventListener('click',e=>{if(e.target.closest('[data-pvp]'))this.toggle();else if(e.target.closest('[data-pvr]'))this.load(this.it,true)})}
 load(it,auto){
  this.stop();this.it=it;this.t=0;const src=it.trailer||blobs[it.id];const ok=owns(me(),it);
  const s=(syn(it).match(/[^.!?,]+[.!?,]?/g)||[]).map(x=>x.trim()).filter(Boolean);this.subs=s.length?s:[it.t];
  this.root.innerHTML=`<div class="pv-stage" style="--glow:${glow(it)}">${src?`<video src="${esc(src)}" muted playsinline preload="metadata"></video>`:`<div class="pv-art">${pic({...it,t:''},800,450)}</div>`}
   <div class="pv-scan"></div><div class="hudc"></div><div class="pv-rec"><i></i>${esc(T('preview_title').toUpperCase())}</div><div class="pv-sub"></div><div class="pv-eq"><i></i><i></i><i></i><i></i><i></i></div>
   <button class="pv-big" data-pvp aria-label="${esc(T('preview30'))}">${ICON_PLAY}</button>
   <div class="pv-end"><div><b>${T('preview_end')}</b><p style="margin:6px 0 10px;font-weight:700">${esc(it.t)}</p><div class="acts">${ok?`<button class="btn pri sm" data-play="${esc(it.id)}">${T('watch_full')}</button>`:`<button class="btn pri sm" data-pay="${esc(it.id)}">${T('unlock')} · ${fcfa(it.price)}</button>`}<button class="btn sm" data-pvr>${T('replay')}</button></div></div></div>${b18(it)}</div>
   <div class="pv-bar"><button class="ico" data-pvp aria-label="Play/Pause">${ICON_PLAY}</button><div class="track"><i></i></div><span class="pv-time">0:00 / 0:30</span></div>`;
  this.st=this.root.querySelector('.pv-stage');this.v=this.root.querySelector('video');this.bar=this.root.querySelector('.track i');this.tm=this.root.querySelector('.pv-time');this.sb=this.root.querySelector('.pv-sub');this.btn=this.root.querySelector('.pv-bar .ico');
  this.paint();if(auto==='hover'&&adult(it)&&!ageOK())auto=false;if(auto)this.play();
 }
 play(){if(!this.it)return;if(adult(this.it)&&!ageOK()){ageGate(()=>this.play());return}if(this.t>=PV_LEN){this.load(this.it,true);return}
  if(pvActive&&pvActive!==this)pvActive.pause();pvActive=this;this.on=true;this.st.classList.add('playing');this.st.classList.remove('ended');
  if(this.v)this.v.play().catch(()=>{});this.btn.innerHTML=ICON_PAUSE;this.last=performance.now();this.loop()}
 pause(){this.on=false;cancelAnimationFrame(this.raf);if(this.st){this.st.classList.remove('playing');this.btn.innerHTML=ICON_PLAY}if(this.v)this.v.pause()}
 toggle(){this.on?this.pause():this.play()}
 loop(){this.raf=requestAnimationFrame(now=>{if(!this.on)return;if(this.v)this.t=this.v.currentTime;else this.t+=(now-this.last)/1000;this.last=now;this.paint();
  if(this.t>=PV_LEN||(this.v&&this.v.ended)){this.end();return}this.loop()})}
 paint(){const t=Math.min(this.t,PV_LEN);this.bar.style.width=(t/PV_LEN*100)+'%';this.tm.textContent=`0:${String(Math.floor(t)).padStart(2,'0')} / 0:30`;
  const i=Math.min(this.subs.length-1,Math.floor(t/PV_LEN*this.subs.length));const txt=this.on||t>0?this.subs[i]:'';if(this.sb.textContent!==txt)this.sb.textContent=txt}
 end(){this.pause();this.t=PV_LEN;this.paint();this.st.classList.add('ended')}
 stop(){this.pause();if(this.v){this.v.removeAttribute('src');this.v.load()}}
}
let pvSide=null,pvModal=null;

/* ---------- 6. Accueil + Hub ---------- */
const CH=[['all','cat_all'],['film','cat_film'],['serie','cat_serie'],['clip','cat_clip'],['doc','cat_doc'],['court','cat_court'],['free','cat_free']];
function renderHome(){
 $('#chips').innerHTML=CH.map(([k,l])=>`<button class="chip${filt===k?' on':''}" data-f="${k}">${T(l)}</button>`).join('');
 const L=all().filter(i=>filt==='all'||(filt==='free'?!i.price:i.k===filt));
 const heroItems=(filt==='all'?CATALOG.filter(i=>i.top).sort((a,b)=>a.top-b.top):L).slice(0,5);
 $('#hero').innerHTML=heroItems.map(it=>`<button class="slide" data-open="${esc(it.id)}" style="--glow:${glow(it)}">${pic({...it,t:''},800,450)}<span class="hudc"></span><span class="meta"><strong>${esc(it.t)}</strong>${tag(it)}<span class="note">${esc([gen(it.g),it.y,dur(it.d)].filter(Boolean).join(' · '))}</span></span></button>`).join('')||`<p class="empty">${T('no_content')}</p>`;
 $('#dots').innerHTML=heroItems.map((_,i)=>`<button aria-label="${i+1}" data-dot="${i}" class="${i?'':'on'}"></button>`).join('');
 $('#rChan').innerHTML=chanList().map(c=>`<button class="chan" data-ch="${esc(c.id)}" style="--cc:${c.c==='#000'?'#fcd116':c.c}"><div style="background:${c.real&&logoList(c).length?'#fff':c.c}">${logoList(c).length?logoImg(c,c.real?'width:100%;height:100%;object-fit:contain;padding:4px':'width:100%;height:100%;object-fit:cover'):esc(c.n.split(/\s+/).filter(Boolean).slice(0,3).map(w=>w[0]).join('').toUpperCase())}</div>${c.isNew?`<span class="cnew">${T('new_badge')}</span>`:''}${esc(c.n)}</button>`).join('');
 const rows=[];const rail=h=>`<div class="rail">${h}</div>`;
 if(filt==='all'){
  rows.push(['r_top10',rail(CATALOG.filter(i=>i.top).sort((a,b)=>a.top-b.top).map(i=>`<div class="top10"><span>${i.top}</span>${card(i)}</div>`).join(''))]);
  const soon=releases().filter(r=>r.at>=sod(Date.now())).slice(0,8);
  if(soon.length)rows.push(['r_soon',rail(soon.map(soonCard).join('')),'vAgenda']);
  rows.push(['r_new',ups.length?rail(ups.map(i=>card(i)).join('')):`<p class="empty">${T('no_uploads')}</p>`]);
 }
 const sec=(t,arr,w)=>arr.length&&rows.push([t,rail(arr.map(i=>card(i,w)).join(''))]);
 sec('r_films',L.filter(i=>i.k==='film'));
 sec('r_series',L.filter(i=>i.k==='serie'),1);
 sec('r_clips',L.filter(i=>i.k==='clip'),1);
 sec('r_docs',L.filter(i=>i.k==='doc'),1);
 sec('r_courts',L.filter(i=>i.k==='court'));
 sec('r_free',L.filter(i=>!i.price));
 $('#rows').innerHTML=rows.map(([t,h,go])=>`<section class="row rv"><h2 class="ttl">${T(t)}${go?`<button class="more" data-go="${go}">${T('see_agenda')}</button>`:''}</h2>${h}</section>`).join('')||`<p class="empty">${T('no_content')}</p>`;
 renderSide();rv();
}
function renderSide(){
 if(pvSide)pvSide.stop();
 const cur=pvSide&&pvSide.it?pvSide.it.id:'c1';
 $('#pvPanel').innerHTML=`<div class="pv-head"><h2 class="ttl" id="pvTitle">${T('preview_title')}</h2><span class="pv-badge">HD · 30 s</span></div><div id="pvRoot"></div><div class="pv-info" id="pvInfo"></div><p class="note" style="margin:6px 0 0">${T('preview_hint')}</p><div class="pv-pick" id="pvPick">${all().slice(0,16).map(i=>`<button data-pvsel="${esc(i.id)}" aria-label="${esc(i.t)}">${pic(i,120,180)}</button>`).join('')}</div>`;
 pvSide=new Preview($('#pvRoot'));pvSelect(cur,false);
 renderHub();
 $('#spotPanel').innerHTML=`<h2 class="ttl" id="spotTitle">${T('spot_title')}<button class="more" data-go="vTalents">${T('see_talents')}</button></h2><p class="note" style="margin:4px 0 10px">${T('spot_lead')}</p><div class="trail">${[...TALENTS].sort(byFol).slice(0,6).map(tcard).join('')}</div>`;
}
function pvSelect(id,auto){
 const it=find(id);if(!it||!pvSide)return;pvSide.load(it,auto);
 $('#pvInfo').innerHTML=`<div><b>${esc(it.t)}</b><span class="note">${esc([gen(it.g),it.y,dur(it.d)].filter(Boolean).join(' · '))}</span></div>${tag(it)}<button class="btn sm" data-open="${esc(it.id)}">${T('see_sheet')}</button>`;
 $$('#pvPick button').forEach(b=>b.classList.toggle('on',b.dataset.pvsel===id));
}
const HUB=['cal','views','best','sales','awards','stars','papa'];
function renderHub(){
 const yr=Math.max(...CATALOG.map(i=>i.y));
 const lab={cal:T('tab_cal'),views:T('tab_views'),best:T('tab_best',{y:yr}),sales:T('tab_sales'),awards:T('tab_awards'),stars:T('tab_stars'),papa:T('tab_papa')};
 let body='';
 const rk=(arr,val,sub)=>{const max=Math.max(...arr.map(val),1);return `<ol class="rank">${arr.map((i,n)=>`<li><button data-open="${esc(i.id)}"><span class="n">${n+1}</span><span class="th">${pic(i,120,180)}</span><span><b>${esc(i.t)}</b><small>${sub(i)}</small><span class="meter"><i style="transform:scaleX(${val(i)/max})"></i></span></span></button></li>`).join('')}</ol>`};
 if(hubTab==='cal'){const up=releases().filter(r=>r.at>=sod(Date.now())).slice(0,4);
  body=calHTML(hubMonth,'hub')+`<div class="up">${up.map(upItem).join('')}</div><button class="btn more-link" data-go="vAgenda">${T('see_agenda')}</button>`}
 if(hubTab==='views')body=rk([...all()].sort((a,b)=>vCount(b)-vCount(a)).slice(0,8),vCount,i=>T('n_views',{n:kfmt(vCount(i))}));
 if(hubTab==='best')body=rk(all().filter(i=>i.y===yr&&i.r).sort((a,b)=>b.r-a.r).slice(0,8),i=>i.r,i=>`★ ${i.r.toLocaleString(LOC())} /10 · ${esc(gen(i.g))}`);
 if(hubTab==='sales')body=rk(all().filter(i=>i.price).sort((a,b)=>sCount(b)-sCount(a)).slice(0,8),sCount,i=>T('n_sales',{n:num(sCount(i))})+' · '+fcfa(i.price));
 if(hubTab==='awards')body=`<p class="note" style="margin:0 0 8px">🏆 ${esc(AWARDS.edition)}</p>`+awardsHTML();
 if(hubTab==='stars'){const grp=[['f_cast',t=>t.role==='actor'||t.role==='actress',3],['f_dir',t=>t.role==='director',2],['f_prod',t=>t.role==='producer',2],['f_art',t=>t.role==='artist',2],['f_arts',t=>t.role==='art',2]];
  body=grp.map(([l,f,n])=>`<p class="note" style="margin:10px 0 6px;font-weight:700;text-transform:uppercase;letter-spacing:.6px">${T(l)}</p><ol class="rank">${TALENTS.filter(f).sort(byFol).slice(0,n).map((t,i)=>`<li><button data-talent="${t.id}"><span class="n">${i+1}</span><span class="th rd">${face(t)}</span><span><b>${esc(t.n)}</b><small>${esc(role(t))}${t.fol?' · '+T('n_fol',{n:kfmt(t.fol)}):''}</small></span></button></li>`).join('')}</ol>`).join('')}
 if(hubTab==='papa')body=`<div class="papa mini">${PAPARAZZI.slice(0,4).map(snapFig).join('')}</div><button class="btn more-link" data-go="vNews">${T('see_news')}</button>`;
 $('#hubPanel').innerHTML=`<div class="hub-head"><h2 class="ttl" id="hubTitle">${T('hub_title')}</h2><p class="note">${T('hub_lead')}</p></div><div class="htabs" role="tablist">${HUB.map(k=>`<button role="tab" aria-selected="${k===hubTab}" data-hub="${k}">${esc(lab[k])}</button>`).join('')}</div><div class="hbody" role="tabpanel">${body}</div>`;
}
const awardsHTML=()=>`<div class="aw">${AWARDS.list.map(a=>{const w=a.w[0]==='t'?tal(a.w):find(a.w);if(!w)return'';return `<button ${a.w[0]==='t'?`data-talent="${w.id}"`:`data-open="${w.id}"`}><span class="tro"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M7 3h10v3h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 15.9V18h3v3H8v-3h3v-2.1A5 5 0 0 1 8.3 13H8a4 4 0 0 1-4-4V6h3zm-1 5v1a2 2 0 0 0 1.2 1.8A5 5 0 0 1 7 9V8zm12 0h-1v1a5 5 0 0 1-.2 1.8A2 2 0 0 0 18 9z"/></svg></span><span><small>${T(a.cat)}</small><b>${esc(w.n||w.t)}</b></span></button>`}).join('')}</div>`;
const snapFig=p=>`<figure class="snap"><div class="ph">${snap(p)}</div><figcaption>${esc((lang==='en'&&p.t_en)||p.t)}<small>📍 ${esc(p.place)} · ${esc(fmtD(p.at,{day:'numeric',month:'short'}))}</small></figcaption></figure>`;
const upItem=r=>{const d=new Date(r.at);return `<button class="k-${r.k}" data-rel="${r.id}"><span class="dbox"><b>${d.getDate()}</b><small>${esc(fmtD(r.at,{month:'short'}))}</small></span><span><b>${esc(r.t)}</b><small><span class="kdot"></span> ${T('k_'+r.k)} · ${esc(fmtT(r.at))}</small></span><span class="cdn">${esc(until(r.at))}</span></button>`};

/* ---------- 7. Médiathèque ---------- */
const LT=['catalog','owned','list'],LK=[['all','cat_all'],['film','cat_film'],['serie','cat_serie'],['clip','cat_clip'],['doc','cat_doc'],['court','cat_court'],['free','cat_free']];
const LS=[['pop','sort_pop'],['new','sort_new'],['rate','sort_rate'],['price','sort_price'],['az','sort_az']];
function renderLib(){
 const A=all(),u=me();
 const hours=Math.round(A.reduce((s,i)=>s+mins(i.d),0)/60);
 $('#libStats').innerHTML=[[A.length,'st_titles','var(--y)'],[hours,'st_hours','var(--cy)'],[A.filter(i=>!i.price).length,'st_free','#19c977'],[chanList().length,'st_creators','#6fa2ec']].map(([n,l,c])=>`<div style="--sc:${c}"><b>${num(n)}</b><span>${T(l)}</span></div>`).join('');
 $('#libTabs').innerHTML=LT.map(k=>`<button role="tab" aria-selected="${k===libTab}" data-lt="${k}">${T('tab_'+k)}</button>`).join('');
 $('#libChips').innerHTML=LK.map(([k,l])=>`<button class="chip${libK===k?' on':''}" data-lk="${k}">${T(l)}</button>`).join('');
 const sel=$('#libSort');sel.innerHTML=LS.map(([k,l])=>`<option value="${k}"${k===libSort?' selected':''}>${T(l)}</option>`).join('');
 $$('[data-lv]').forEach(b=>b.classList.toggle('on',b.dataset.lv===libView));
 const q=$('#libQ').value.trim().toLowerCase();
 let L=A;
 if(libTab==='owned')L=L.filter(i=>(i.price&&owns(u,i))||(u&&i.owner===u.id));
 if(libTab==='list')L=L.filter(i=>favs.includes(i.id));
 L=L.filter(i=>libK==='all'||(libK==='free'?!i.price:i.k===libK));
 if(q)L=L.filter(i=>[i.t,i.g,gen(i.g),syn(i),chName(i.ch),i.ownerName,...(i.cast||[]).map(id=>(tal(id)||{}).n)].join(' ').toLowerCase().includes(q));
 const S={pop:(a,b)=>vCount(b)-vCount(a),new:(a,b)=>(b.at||Date.UTC(b.y,0))-(a.at||Date.UTC(a.y,0)),rate:(a,b)=>(b.r||0)-(a.r||0),price:(a,b)=>(a.price||0)-(b.price||0),az:(a,b)=>a.t.localeCompare(b.t,LOC())};
 L=[...L].sort(S[libSort]);
 $('#libCount').textContent=T('n_results',{n:L.length});
 const g=$('#libGrid');g.className='lib '+libView;
 g.innerHTML=L.map(i=>`<article class="lit">${card(i)}<div class="lm"><b>${esc(i.t)}</b><small>${esc([T('k_'+i.k),gen(i.g),i.y,dur(i.d)].filter(Boolean).join(' · '))}</small><p>${esc(syn(i))}</p>${libView==='list'?`<div class="acts" style="margin-top:8px"><button class="btn sm" data-open="${esc(i.id)}">${T('see_sheet')}</button><button class="btn sm${favs.includes(i.id)?' on':''}" data-fav="${esc(i.id)}">${favs.includes(i.id)?T('mylist_in'):T('mylist_add')}</button></div>`:''}</div></article>`).join('')
  ||`<p class="empty" style="margin:0;grid-column:1/-1">${libTab==='list'?T('empty_list'):libTab==='owned'?T('empty_owned'):T('no_result')}</p>`;
}

/* ---------- 8. Calendrier des sorties ---------- */
const AK=[['all','cat_all'],['film','cat_film'],['serie','cat_serie'],['clip','cat_clip'],['doc','cat_doc'],['event','cat_event']];
function calHTML(month,ctx){
 const y=month.getFullYear(),m=month.getMonth(),first=new Date(y,m,1),start=new Date(y,m,1-((first.getDay()+6)%7));
 const R=releases().filter(r=>ctx==='hub'||agK==='all'||r.k===agK);const byDay={};R.forEach(r=>(byDay[dkey(r.at)]=byDay[dkey(r.at)]||[]).push(r));
 const wd=[...Array(7)].map((_,i)=>new Date(2024,0,1+i).toLocaleDateString(LOC(),{weekday:ctx==='hub'?'narrow':'short'}).replace('.',''));
 const today=dkey(Date.now());let cells='';
 for(let i=0;i<42;i++){const d=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i);if(i%7===0&&i>=35&&d.getMonth()!==m)break;const k=dkey(d),ev=byDay[k]||[];
  cells+=`<button class="d${d.getMonth()!==m?' out':''}${ev.length?' has':''}${k===today?' today':''}${ctx==='ag'&&agSel===k?' sel':''}" data-day="${k}" data-ctx="${ctx}" aria-label="${esc(fmtD(d,{weekday:'long',day:'numeric',month:'long'}))}${ev.length?' · '+ev.length:''}"><span>${d.getDate()}</span>${ev.length?`<span class="ds">${ev.slice(0,3).map(r=>`<span class="kdot k-${r.k}"></span>`).join('')}</span>${ev.slice(0,2).map(r=>`<span class="ce k-${r.k}">${esc(r.t)}</span>`).join('')}`:''}</button>`}
 return `<div class="cal-nav"><button class="ico" data-cal="${ctx}:-1" aria-label="${T('prev_m')}">‹</button><b>${esc(first.toLocaleDateString(LOC(),{month:'long',year:'numeric'}))}</b><button class="ico" data-cal="${ctx}:1" aria-label="${T('next_m')}">›</button></div><div class="cal">${wd.map(w=>`<span class="wd">${esc(w)}</span>`).join('')}${cells}</div>`;
}
function evItem(r){
 const past=r.at<sod(Date.now()),on=rems.includes(r.id);
 return `<article class="ev k-${r.k}${past?' past':''}"><button class="th" data-rel="${r.id}" style="border:0;padding:0" aria-label="${esc(r.t)}">${art({...r,t:''},300,450)}</button><div><span class="when">${esc(fmtD(r.at,{weekday:'short',day:'numeric',month:'short'}))} · ${esc(fmtT(r.at))} · ${esc(until(r.at))}</span><b>${esc(r.t)}</b><span class="note">${ktag(r.k)} ${esc([r.place,chName(r.ch)||r.by].filter(Boolean).join(' · '))}</span>
  <div class="ea">${r.ref?`<button class="btn sm" data-open="${esc(r.ref)}">${T('see_sheet')}</button>`:''}${past?'':`<button class="btn sm${on?' on':''}" data-rem="${r.id}">${on?T('reminded'):T('remind')}</button><button class="btn sm" data-ics="${r.id}">${T('ics')}</button>`}</div></div></article>`;
}
function renderAgenda(){
 $('#agChips').innerHTML=AK.map(([k,l])=>`<button class="chip${agK===k?' on':''}" data-ak="${k}">${T(l)}</button>`).join('');
 $('#calBig').innerHTML=calHTML(agMonth,'ag');
 const R=releases().filter(r=>agK==='all'||r.k===agK);
 let h;
 if(agSel){const L=R.filter(r=>dkey(r.at)===agSel);const [y,m,d]=agSel.split('-').map(Number);
  h=`<h3>${esc(T('day_list',{d:fmtD(new Date(y,m-1,d),{weekday:'long',day:'numeric',month:'long'})}))}</h3>${L.map(evItem).join('')||`<p class="empty" style="margin:0">${T('no_event')}</p>`}<button class="btn sm" data-day="" data-ctx="ag">${T('upcoming')} →</button>`}
 else{const up=R.filter(r=>r.at>=sod(Date.now())),past=R.filter(r=>r.at<sod(Date.now())).reverse();
  h=`<h3>${T('upcoming')}</h3>${up.map(evItem).join('')||`<p class="empty" style="margin:0">${T('no_event')}</p>`}${past.length?`<h3>${T('released')}</h3>${past.slice(0,3).map(evItem).join('')}`:''}`}
 $('#agList').innerHTML=h;
}
function ics(r){
 const p=n=>String(n).padStart(2,'0'),f=t=>{const d=new Date(t);return `${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`};
 const clean=s=>String(s||'').replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');
 const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Lionel Concept//Gabao Movies//FR','CALSCALE:GREGORIAN','BEGIN:VEVENT',`UID:${r.id}-${r.at}@gabaomovies`,`DTSTAMP:${f(Date.now())}`,`DTSTART:${f(r.at)}`,`DTEND:${f(r.at+2*36e5)}`,
  `SUMMARY:${clean('Gabao Movies · '+r.t)}`,`LOCATION:${clean(r.place||'Gabao Movies')}`,`DESCRIPTION:${clean(T('k_'+r.k)+' · '+(chName(r.ch)||''))}`,'BEGIN:VALARM','TRIGGER:-PT1H','ACTION:DISPLAY',`DESCRIPTION:${clean(r.t)}`,'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar;charset=utf-8'}));a.download=('gabao-'+r.t).normalize('NFD').replace(/[^\w-]+/g,'-').toLowerCase().slice(0,50)+'.ics';
 document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}

/* ---------- 9. Talents ---------- */
let talArt='';
const TK=[['all','f_all',()=>true],['cast','f_cast',t=>t.role==='actor'||t.role==='actress'],['dir','f_dir',t=>t.role==='director'],['prod','f_prod',t=>t.role==='producer'],['art','f_art',t=>t.role==='artist'],['arts','f_arts',t=>t.role==='art'&&(!talArt||t.sub===talArt)]];
function renderTalents(){
 $('#talChips').innerHTML=TK.map(([k,l])=>k==='arts'?`<label class="chip chip-sel${talK===k?' on':''}"><span>🎨 ${T(l)}</span><select id="talArt" aria-label="${esc(T('f_arts'))}"><option value="">${T('arts_all')}</option>${ARTS.map(a=>`<option value="${a[0]}"${talArt===a[0]?' selected':''}>${esc(lang==='en'?a[2]:a[1])}</option>`).join('')}</select><b aria-hidden="true">▾</b></label>`:`<button class="chip${talK===k?' on':''}" data-tk="${k}">${T(l)}</button>`).join('');
 renderTalGrid();
}
function renderTalGrid(){
 const q=$('#talQ').value.trim().toLowerCase(),f=TK.find(x=>x[0]===talK)[2];
 const L=TALENTS.filter(f).filter(t=>!q||[t.n,t.city,role(t),bio(t)].join(' ').toLowerCase().includes(q)).sort(byFol);
 $('#talGrid').innerHTML=L.map(tcard).join('')||`<p class="empty" style="margin:0">${T('no_result')}</p>`;rv();
}

/* ---------- 10. Actualités, awards, paparazzi, partenaires ---------- */
function renderNews(){
 $('#newsList').innerHTML=NEWS.map((n,i)=>`<article class="post rv"><div class="pic">${art({...n,id:'n'+i,t:''},640,320)}</div><div class="b"><span class="kick">${T('nc_'+n.c)} · ${esc(fmtD(n.at,{day:'numeric',month:'short',year:'numeric'}))}</span><h3>${esc((lang==='en'&&n.t_en)||n.t)}</h3><p>${esc((lang==='en'&&n.x_en)||n.x)}</p></div></article>`).join('');
 $('#awTitle').textContent='🏆 '+AWARDS.edition;
 $('#awList').innerHTML=awardsHTML().replace('class="aw"','class="aw awards"');
 $('#papaList').innerHTML=PAPARAZZI.map(snapFig).join('');rv();
}
/* Partenaires : institution principale, mairies des 9 chefs-lieux, partenaires techniques.
   Emblèmes dessinés (aucun blason officiel reproduit) ; remplacez par les logos fournis par chaque partenaire (champ img). */
function emblem(txt,c1,c2){const id='em'+(uidN++);return `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><circle cx="60" cy="60" r="56" fill="url(#${id})"/><circle cx="60" cy="60" r="46" fill="none" stroke="#fff" stroke-opacity=".35" stroke-dasharray="2 5"/><path d="M60 14 L64 26 L60 23 L56 26Z" fill="#fcd116"/><rect x="22" y="96" width="76" height="5" rx="2" fill="#00a65a"/><rect x="22" y="101" width="76" height="5" rx="2" fill="#fcd116"/><rect x="22" y="106" width="76" height="5" rx="2" fill="#3a75c4"/><text x="60" y="72" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${txt.length>2?26:34}" fill="#fff">${esc(txt)}</text></svg>`}
const pStatus=p=>`<span class="st ${p.signed?'st-ok':'st-pending'}">${p.signed?T('p_signed'):T('p_progress')}</span>`;
function renderPartners(){
 const M=PARTNERS.main,P=[{img:'assets/lionel-concept.png',n:'Lionel Concept',r:T('lc_role'),x:T('lc_x'),extra:`<p>📞 <a href="tel:+24174129812">074 12 98 12</a><br>✉️ <a href="mailto:lionelconcept1@gmail.com">lionelconcept1@gmail.com</a></p>`,c:'#fcd116'},
  {img:'assets/gallywood-tv.jpg',n:'Gallywood TV',r:T('gal_role'),x:T('gal_x'),extra:`<button class="btn sm" data-ch="gal">${T('see_channel')}</button>`,c:'#3a75c4'}];
 $('#partnerList').innerHTML=`<article class="pmain glass rv"><div class="pem">${M.img?`<img src="${esc(M.img)}" alt="">`:emblem('MCA','#0b3d24','#0a2a4a')}</div><div><span class="kick">★ ${T('p_main')}</span><h2>${esc(M.n)}</h2><p>${esc(lang==='en'?M.x_en:M.x)}</p>${pStatus(M)}</div></article>
 <h2 class="ttl big">${T('p_media')}</h2><p class="lead">${T('p_media_x')}</p>
 <div class="pcity">${PARTNERS.media.map((m,i)=>{const c=CHANNELS.find(x=>x.id===m.id);if(!c)return'';return `<article class="city glass rv" style="--d:${i*60}ms"><div class="pem sm" style="background:#fff;border-radius:14px;flex:none;width:68px;height:68px;display:grid;place-items:center;overflow:hidden">${logoList(c).length?logoImg(c,'width:100%;height:100%;object-fit:contain;padding:6px'):emblem(initials(c.n),c.c,'#050b08')}</div><div><b>${esc(c.n)}</b><small>${esc(lang==='en'&&c.x_en?c.x_en:c.x||'')}</small>${pStatus(m)}<button class="btn sm" data-ch="${esc(c.id)}">${T('see_channel')}</button></div></article>`}).join('')}</div>
 <h2 class="ttl big">${T('p_cities')}</h2><p class="lead">${T('p_cities_x')}</p>
 <div class="pcity">${PARTNERS.cities.map((c,i)=>`<article class="city glass rv" style="--d:${i*60}ms"><div class="pem sm">${c.img?`<img src="${esc(c.img)}" alt="">`:emblem(c.c.slice(0,2).toUpperCase(),['#0b3d24','#1a2350','#3b1236','#0e5a6e','#4a2a0a','#0a3a4a','#5a0b2a','#163a6b','#24512c'][i%9],'#050b08')}</div><div><b>${esc(c.n)}</b><small>${T('p_prov')} ${esc(c.p)}</small>${pStatus(c)}</div></article>`).join('')}</div>
 <h2 class="ttl big">${T('p_tech')}</h2>
 <div class="tgrid pgrid">${P.map(p=>`<div class="tcard logo-card rv" style="--glow:${p.c}99;--tc:${p.c}"><div class="tin"><button class="tface tfront" aria-expanded="false" aria-label="${esc(p.n)}"><img src="${p.img}" alt="${esc(p.n)}"><span class="trole">${esc(p.r)}</span><span class="tplate"><b>${esc(p.n)}</b><small>${esc(p.r)}</small><span class="hint">${T('tap_bio')}</span></span></button>
  <div class="tface tback" inert><span class="r">${esc(p.r)}</span><h3>${esc(p.n)}</h3><div class="bio"><p>${esc(p.x)}</p>${p.extra}</div><div class="ta"><button class="btn sm" data-tflip>${T('back')}</button></div></div></div></div>`).join('')+
  [['slot_pay','slot_pay_x'],['slot_sp','slot_sp_x']].map(([t,x])=>`<div class="tcard slot rv"><div class="tface"><div class="plus">+</div><b>${T(t)}</b><span class="note">${T(x)}</span><span class="tag kt" style="margin:8px auto 0">${T('place_free')}</span></div></div>`).join('')}</div>`;rv();
}

/* ---------- 11. Navigation ---------- */
const VIEWS={vHome:'',vLib:'mediatheque',vAgenda:'sorties',vTalents:'talents',vServices:'services',vRadio:'radio',vChat:'chat',vNews:'actualites',vPartners:'partenaires',vPublish:'publier',vAccount:'compte'};
const NAV_I={vHome:'home',vLib:'lib',vAgenda:'agenda',vTalents:'talents',vServices:'services',vRadio:'radio',vChat:'chat',vNews:'news',vPartners:'partners',vPublish:'publish',vAccount:'account'};
let curView='vHome';
function show(v,push=true){
 curView=v;closeDrawer();
 Object.keys(VIEWS).forEach(k=>$('#'+k).classList.toggle('hide',k!==v));
 $$('.nav [data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
 $('#chips').classList.toggle('hide',v!=='vHome');
 if(v!=='vHome'&&pvSide)pvSide.pause();
 closeSubmenu();
 ({vLib:renderLib,vAgenda:renderAgenda,vTalents:renderTalents,vPublish:renderPublish,vAccount:renderAccount,vServices:renderServices,vRadio:renderRadio,vChat:renderChat,vPartners:renderPartners}[v]||(()=>{}))();
 chatBadge();
 if(push)history.replaceState(null,'',VIEWS[v]?'#'+VIEWS[v]:location.pathname+location.search);
 window.scrollTo(0,0);rv();
}
const fromHash=()=>{const h=location.hash.slice(1);show(Object.keys(VIEWS).find(k=>VIEWS[k]===h)||'vHome',false)};
window.addEventListener('hashchange',fromHash);
function openDrawer(){
 $('#drawer').innerHTML=`<div class="drw" id="drw"><div class="drw-in glass" role="dialog" aria-modal="true" aria-label="${T('menu')}">
  <div style="display:flex;align-items:center;gap:10px"><img src="assets/logo/logo-icon.svg" alt="" width="44" height="44"><span class="logo" style="font-size:22px;flex:1">GABAO <b>MOVIES</b></span><button class="ico" data-dclose aria-label="${T('close')}" style="border:1px solid rgba(255,255,255,.2)">×</button></div>
  <div class="hud"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span><b class="clkTime">--:--:--</b><small class="clkDate"></small></span></div>
  <nav>${Object.keys(VIEWS).map(k=>`<button data-go="${k}" class="${k===curView?'on':''}">${T(NAV_I[k])}${k==='vChat'?'<span class="nb hide"></span>':''}</button>${k==='vServices'?['event','choreo'].map(c=>`<button class="dsub" data-sub="vServices:${c}">${SERVICES[c].icon} ${T('svc_'+c)}</button>`).join(''):''}`).join('')}</nav>
  <div><p class="note" style="margin:0 0 6px">${T('lang')}</p><div class="lang"><button data-lang="fr" class="${lang==='fr'?'on':''}">FR</button><button data-lang="en" class="${lang==='en'?'on':''}">EN</button></div></div>
  <div><p class="note" style="margin:0 0 6px">${T('contact')}</p><a class="hud" href="tel:+24174129812"><span><b style="font-family:Inter">074 12 98 12</b><small>lionelconcept1@gmail.com</small></span></a></div>
  <p class="note" style="margin-top:auto">${T('footer')}</p></div></div>`;
 lockScroll(true);tick();chatBadge();
}
function closeDrawer(){if($('#drw')){$('#drawer').innerHTML='';lockScroll(false)}}

/* ---------- 12. Fiches (titre, talent, sortie, chaîne) ---------- */
const backBtn=()=>`<button class="back-big" data-close aria-label="${T('back_l')}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 5l-7 7 7 7"/></svg><span>${T('back_l')}</span></button>`;
function modal(html){if(pvModal){pvModal.stop();pvModal=null}$('#modal').innerHTML=`<div class="ovl" id="ovl"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;lockScroll(true);const x=$('#modal .x');x&&x.focus({preventScroll:true})}
function close(){if(pvModal){pvModal.stop();pvModal=null}clearTimeout(pay.timer);$('#modal').innerHTML='';if(!$('#drw')&&!$('#srch'))lockScroll(false)}
function openItem(id,preview){
 const it=find(id);if(!it)return;const u=me();const ok=owns(u,it);
 if(pvSide)pvSide.pause();
 const ch=CHANNELS.find(c=>c.id===it.ch);const by=it.mine?it.ownerName:(ch?ch.n:'');
 const ppl=[it.dir&&peopleChip(it.dir,T('directed')),...(it.cast||[]).map(c=>peopleChip(c)),it.prod&&it.prod!==it.dir&&peopleChip(it.prod,T('produced'))].filter(Boolean).join('');
 const fav=favs.includes(it.id);
 modal(`<div class="art" id="mArt">${backBtn()}<button class="x" data-close aria-label="${T('close')}">×</button><div class="art-in" id="mArtIn">${pic(it,800,450)}</div></div><div class="pad">
  <h3>${esc(it.t)}</h3><p class="note" style="margin:6px 0">${esc([T('k_'+it.k),gen(it.g),it.y,dur(it.d)].filter(Boolean).join(' · '))}${by?' · '+esc(by):''}</p>${tag(it)}
  <div class="meta-row">${it.r?`<span>${T('rating')} <b>★ ${it.r.toLocaleString(LOC())}</b></span>`:''}<span><b>${kfmt(vCount(it))}</b> ${T('views')}</span></div>
  ${adult(it)?`<p class="warn18"><b>18+</b> ${T('adult_x')}</p>`:''}<p style="margin:8px 0 0">${esc(syn(it)||T('no_syn'))}</p>${ppl?`<div class="people">${ppl}</div>`:''}
  <div class="acts">${ok?`<button class="btn pri" data-play="${esc(it.id)}">${T('watch')}</button>`:`<button class="btn pri" data-pay="${esc(it.id)}">${T('unlock')} · ${fcfa(it.price)}</button>`}<button class="btn" data-pvopen="${esc(it.id)}">${T('preview30')}</button><button class="btn${fav?' on':''}" data-fav="${esc(it.id)}">${fav?T('mylist_in'):T('mylist_add')}</button></div>
  ${!ok?`<p class="note">${T('pass_hint',{d:PASS.days,p:fcfa(PASS.price)})}</p>`:''}</div>`);
 if(preview)startModalPreview(it);
}
function startModalPreview(it){const a=$('#mArt');if(!a||!it)return;a.classList.add('pv');if(pvSide)pvSide.pause();if(pvModal){pvModal.load(it,true);return}pvModal=new Preview($('#mArtIn'));pvModal.load(it,true)}
function openTalent(id){
 const t=tal(id);if(!t)return;const films=t.films.map(find).filter(Boolean);
 modal(`<div style="position:relative;padding-top:56px">${backBtn()}<button class="x" data-close aria-label="${T('close')}">×</button><div class="tprof" style="--glow:${t.pal[1]}"><div class="ph">${face(t)}</div><div><span class="note" style="font-family:var(--hud);letter-spacing:1px;color:var(--y);text-transform:uppercase;font-size:11px">${esc(role(t))}</span><h3>${esc(t.n)}</h3><p class="note" style="margin:4px 0">📍 ${esc(t.city)}${t.fol?' · '+T('n_fol',{n:kfmt(t.fol)}):''}</p></div></div></div>
  <div class="pad"><h4 class="ttl" style="font-size:17px;margin:6px 0 8px">${T('full_bio')}</h4><p style="margin:0 0 10px">${esc(bio(t))}</p>
  <div class="meta-row">${t.born?`<span>${T('born')} <b>${t.born}</b></span>`:''}${t.since?`<span>${T('debut')} <b>${t.since}</b></span>`:''}${t.train?`<span>${T('training')} : <span style="color:var(--ink)">${esc(t.train)}</span></span>`:''}</div>
  ${t.awards.length?`<h4 class="ttl" style="font-size:17px;margin:14px 0 8px">${T('awards')}</h4><p style="margin:0">${t.awards.map(a=>'🏆 '+esc(a)).join('<br>')}</p>`:''}
  ${films.length?`<h4 class="ttl" style="font-size:17px;margin:14px 0 8px">${T('filmo')}</h4>`:''}${t.works&&t.works.length?`<h4 class="ttl" style="font-size:17px;margin:14px 0 8px">${T('works')}</h4><p style="margin:0">${t.works.map(w=>'• '+esc(w)).join('<br>')}</p>`:''}${t.src&&t.src.length?`<p class="note" style="margin:14px 0 0">${T('source')} : ${t.src.map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u.replace(/^https?:\/\//,'').split('/')[0])}</a>`).join(' · ')}</p>`:''}</div>${films.length?`<div class="rail" style="padding:4px 18px 6px">${films.map(f=>card(f)).join('')}</div>`:''}`);
}
function openRelease(id){
 const r=releases().find(x=>x.id===id);if(!r)return;if(r.ref&&find(r.ref)&&r.at<sod(Date.now())){openItem(r.ref);return}
 const on=rems.includes(r.id),past=r.at<sod(Date.now());
 modal(`<div class="art">${backBtn()}<button class="x" data-close aria-label="${T('close')}">×</button><div class="art-in">${art({...r},800,450)}</div></div><div class="pad">
  <span class="note" style="font-family:var(--hud);color:var(--y);letter-spacing:1px">${esc(fmtD(r.at,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))} · ${esc(fmtT(r.at))}</span>
  <h3 style="margin-top:4px">${esc(r.t)}</h3><p class="note" style="margin:6px 0">${ktag(r.k)} ${esc([r.g&&gen(r.g),r.place,chName(r.ch)||r.by].filter(Boolean).join(' · '))} · <b style="color:var(--cy)">${esc(until(r.at))}</b></p>
  ${r.ref&&find(r.ref)?`<p style="margin:8px 0 0">${esc(syn(find(r.ref)))}</p>`:''}
  <div class="acts">${r.ref&&find(r.ref)?`<button class="btn" data-open="${esc(r.ref)}">${T('see_sheet')}</button>`:''}${past?'':`<button class="btn${on?' on':''}" data-rem="${r.id}">${on?T('reminded'):T('remind')}</button><button class="btn pri" data-ics="${r.id}">${T('ics')}</button>`}</div></div>`);
}
function openChannel(id){const c=chanList().find(x=>x.id===id);if(!c)return;const L=all().filter(i=>c.user?i.owner===c.id:i.ch===c.id);const u=c.user?users.find(x=>x.id===id):null;
 modal(`${backBtn()}<div class="pad" style="position:relative;padding-top:64px"><button class="x" data-close aria-label="${T('close')}">×</button><div class="chead"><div class="clogo" style="background:${c.real&&logoList(c).length?'#fff':c.c}">${logoList(c).length?logoImg(c,c.real?'width:100%;height:100%;object-fit:contain;padding:6px':''):esc(c.n.slice(0,2).toUpperCase())}</div><div><h3>${esc(c.n)}</h3><p class="note" style="margin:4px 0">${u?esc([roleName(u),u.city].filter(Boolean).join(' · ')):T('a_chan')} · ${L.length} ${T('st_titles').toLowerCase()}</p></div></div>${u&&u.bio?`<p>${esc(u.bio)}</p>`:''}${c.x?`<p>${esc(lang==='en'&&c.x_en?c.x_en:c.x)}</p>`:''}${c.web?`<p class="note"><a href="${esc(c.web)}" target="_blank" rel="noopener noreferrer">${esc(c.web.replace(/^https?:\/\//,'').replace(/\/$/,''))}</a></p>`:''}<div class="sgrid">${L.map(i=>card(i)).join('')||`<p class="note">${T('chan_empty')}</p>`}</div></div>`)}

/* ---------- 13. Paiement Mobile Money ----------
   Tous les paiements arrivent sur le compte marchand de Gabao Movies (js/config.js › pay).
   kind : item (film) | pass | publish (frais de publication) | signup (compte pro) | service (mise en relation)
   Deux façons de payer :
   • « Payer maintenant » : demande envoyée sur le téléphone du client (simulée ici ; en production via l'agrégateur).
   • « J'ai déjà envoyé » : le client envoie lui-même l'argent au numéro marchand puis saisit la référence du SMS ;
     le back-office vérifie et valide, ce qui débloque l'achat. Fonctionne dès aujourd'hui, sans API. */
let pay={};
const opName=op=>op==='airtel'?'Airtel Money':'Moov Money';
const opNum=op=>op==='airtel'?PAYNUM.airtelShow:PAYNUM.moovShow;
/* Logo d'opérateur : fichier local, sinon image en ligne, sinon le nom écrit */
function opLogo(op){const L=CONFIG.payLogos[op]||[];return `<img class="oplogo" src="${esc(L[0]||'')}" data-alt="${esc(L.slice(1).join('|'))}" alt="${esc(opName(op))}" onerror="const a=(this.dataset.alt||'').split('|').filter(Boolean);if(a.length){this.dataset.alt=a.slice(1).join('|');this.src=a[0]}else{this.replaceWith(Object.assign(document.createElement('b'),{textContent:this.alt}))}">`}
const payAmt=()=>pay.kind==='item'?(pay.offer==='pass'?PASS.price:pay.it.price):pay.amt;
const payLab=()=>pay.kind==='item'?(pay.offer==='pass'?T('pass'):pay.it.t):pay.label;
function payOpen(o){const u=me();if(!u){close();toast(T('login_to_buy'));show('vAccount');return}pay={op:'airtel',mode:'push',...o};payStep1()}
function payStart(id){const it=find(id);if(!it)return;const go=()=>payOpen({kind:'item',id,it,offer:'one'});if(adult(it)&&!ageOK())ageGate(go);else go()}
function payStep1(){
 const it=pay.it,amt=payAmt(),manual=pay.mode==='manual',num=opNum(pay.op);
 modal(`${backBtn()}<div class="pad" style="position:relative;padding-top:64px"><button class="x" data-close aria-label="${T('close')}">×</button>
 <h3 style="margin-right:50px">${T('pay_title')}</h3>
 ${pay.kind==='item'?`<button class="offer${pay.offer==='one'?' sel':''}" data-offer="one"><span>${esc(T('pay_buy',{t:it.t}))}${adult(it)?' <span class="tag t18">18+</span>':''}<br><small class="note">${T('pay_unl')}</small></span><b>${fcfa(it.price)}</b></button>
 <button class="offer${pay.offer==='pass'?' sel':''}" data-offer="pass"><span>${T('pay_pass',{d:PASS.days})}<br><small class="note">${T('pay_pass_x')}</small></span><b>${fcfa(PASS.price)}</b></button>`
 :`<div class="offer sel" style="cursor:default"><span>${esc(pay.label)}<br><small class="note">${esc(pay.sub||'')}</small></span><b>${fcfa(amt)}</b></div>`}
 <div class="ops">${['airtel','moov'].map(op=>`<button class="op op-${op}${pay.op===op?' sel':''}" data-op="${op}" aria-label="${opName(op)}" aria-pressed="${pay.op===op}">${opLogo(op)}</button>`).join('')}</div>
 <div class="payee"><span>${T('pay_to')}</span><b>Gabao Movies</b>${num?`<span class="pnum">${opName(pay.op)} · <b>${esc(num)}</b></span>`:`<span class="note">${T('pay_moov_soon')}</span>`}</div>
 <div class="seg mode" role="radiogroup"><label><input type="radio" name="pm" value="push"${manual?'':' checked'}> ${T('pm_push')}</label><label><input type="radio" name="pm" value="manual"${manual?' checked':''}${num?'':' disabled'}> ${T('pm_manual')}</label></div>
 <form class="f" id="fPay" style="padding:0;border:0;background:none">
 ${manual?`<ol class="steps"><li>${T('pm_step1',{p:'<b>'+fcfa(amt)+'</b>',n:'<b>'+esc(num)+'</b>',op:opName(pay.op)})}</li><li>${T('pm_step2')}</li></ol>`:''}
 <label>${T('pay_num',{op:opName(pay.op)})}<input name="n" inputmode="numeric" maxlength="13" placeholder="${pay.op==='airtel'?'074 xx xx xx':'062 xx xx xx'}" value="${esc(pay.num||myContact().phone||'')}" required></label>
 ${manual?`<label>${T('pm_ref')}<input name="ref" required maxlength="40" placeholder="ex. CI251206.1042.A12345" autocomplete="off"></label>`:''}
 <p id="payErr" class="note" style="color:#ff7a7a;margin:0"></p>
 <button class="btn pri"${!num&&pay.op==='moov'&&manual?' disabled':''}>${manual?T('pm_send'):T('pay_go',{p:fcfa(amt)})}</button>
 <p class="note" style="margin:0">${manual?T('pm_note'):T('pay_sim')}</p></form></div>`);
}
/* Numéros gabonais : 9 chiffres (074…, 077…, 076… Airtel ; 062…, 065…, 066… Moov), 8 chiffres acceptés pour les anciens numéros */
const okPhone=n=>/^0?[67]\d{7}$/.test(n);
function paySubmit(d){
 const n=String(d.n||'').replace(/\D/g,'').replace(/^241/,'');pay.num=n;
 if(!okPhone(n)||(pay.op==='airtel'&&!/^0?7/.test(n))||(pay.op==='moov'&&!/^0?6/.test(n))){$('#payErr').textContent=T('pay_err',{op:opName(pay.op)});return}
 const amt=payAmt();
 if(pay.mode==='manual'){const ref=String(d.ref||'').trim();if(ref.length<4){$('#payErr').textContent=T('pm_ref_err');return}
  const tx=newTx(amt,'pending',ref);onPending(tx);
  modal(`<div class="pad" style="text-align:center"><div style="font-size:54px">⏳</div><h3>${T('pm_wait_t')}</h3><p>${T('pm_wait_x',{p:fcfa(amt),r:'<b>'+esc(ref)+'</b>'})}</p><p class="note">${T('ref',{r:tx.ref})}</p><div class="acts"><button class="btn pri" data-close>${T('close')}</button></div></div>`);
  return}
 modal(`<div class="pad" style="text-align:center"><h3>${T('pay_wait')}</h3><div class="spin"></div>
 <p>${T('pay_sent',{p:fcfa(amt),n:'<b>'+n.replace(/(\d{3})(\d\d)(\d\d)(\d\d)/,'$1 $2 $3 $4')+'</b>'})}<br>${T('pay_code',{op:opName(pay.op)})}</p>
 <p class="note">${T('pay_auto')}</p><button class="btn" data-close>${T('cancel')}</button></div>`);
 pay.timer=setTimeout(()=>paySuccess(amt),3500);
}
function newTx(amt,status,txref){
 const u=me();const tx={id:'tx'+Date.now(),ref:'GM-'+Date.now().toString(36).toUpperCase().slice(-6),u:u.id,name:pubName(u),amt,op:pay.op,kind:pay.kind==='item'&&pay.offer==='pass'?'pass':pay.kind,target:pay.kind==='item'&&pay.offer==='pass'?'':(pay.id||''),lab:payLab(),at:Date.now(),status,mode:pay.mode,from:pay.num,txref:txref||''};
 GM.DB.put('tx',tx);return tx;
}
function onPending(tx){
 if(tx.kind==='publish'){const v=ups.find(x=>x.id===tx.target);if(v){v.status='verif';store.set('ups',ups);GM.DB.put('ups',v)}}
 if(tx.kind==='service'){const r=sreq.find(x=>x.id===tx.target);if(r){r.status='a_verifier';GM.DB.put('sreq',r)}}
 refreshAfterPay();
}
function paySuccess(amt){
 /* Avec Supabase, seul le serveur (webhook de l'agrégateur) ou le back-office valide un paiement */
 if(GM.DB.on){const tx=newTx(amt,'pending');onPending(tx);modal(`<div class="pad" style="text-align:center"><div style="font-size:54px">⏳</div><h3>${T('pm_wait_t')}</h3><p>${T('pm_wait_x',{p:fcfa(amt),r:'<b>'+esc(tx.ref)+'</b>'})}</p><div class="acts"><button class="btn pri" data-close>${T('close')}</button></div></div>`);return}
 const tx=newTx(amt,'ok');GM.applyTx(tx);reload();
 const k=tx.kind,next=pay.next;
 modal(`<div class="pad" style="text-align:center"><div style="font-size:58px;color:var(--g);text-shadow:0 0 30px var(--g)">✓</div><h3>${T('pay_ok')}</h3>
 <p>${fcfa(amt)} · ${opName(pay.op)} → Gabao Movies (${esc(opNum(pay.op))})<br><span class="note">${T('ref',{r:tx.ref})}</span></p>
 ${k==='publish'?`<p>${moder()?T('pub_wait_mod'):T('pub_online',{t:pay.label.replace(/^.*« |».*$/g,'')})}</p>`:''}${k==='signup'?`<p>${T('signup_ok')}</p>`:''}${k==='service'?`<p>${T('sreq_ok')}</p>`:''}
 <div class="acts">${k==='item'&&pay.id?`<button class="btn pri" data-play="${esc(pay.id)}">${T('watch_now')}</button>`:`<button class="btn pri" data-close>${T('close')}</button>`}</div></div>`);
 refreshAfterPay();if(next)next();
}
function refreshAfterPay(){reload();renderHome();if(curView==='vAccount')renderAccount();if(curView==='vPublish')renderPublish();if(curView==='vServices')renderServices();if(curView==='vRadio')renderRadio()}

/* ---------- 14. Lecteur ---------- */
let pt;
function play(id,ok){
 const it=find(id);if(!it)return;
 if(adult(it)&&!ageOK()&&!ok){ageGate(()=>play(id,1));return}
 close();
 if(!owns(me(),it)){openItem(id);return}
 if(pvSide)pvSide.pause();
 views[id]=(views[id]||0)+1;store.set('views',views);
 const src=blobs[id]||it.src||it.url;
 const p=document.createElement('div');p.className='player';p.id='player';
 p.innerHTML=`<div class="ptop"><button class="back-big pback" id="pClose" aria-label="${T('back_l')}"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 5l-7 7 7 7"/></svg><span>${T('back_l')}</span></button><span class="ptitle">${esc(it.t)}</span>${b18(it)}</div>`+
  (src?`<video src="${esc(src)}" controls autoplay playsinline></video><div></div>`:
  `<div class="stage">${pic(it,800,450)}<div class="ph"><div><div style="font-family:Anton,sans-serif;font-size:clamp(26px,5vw,48px)">${esc(it.t)}</div><p class="note" style="color:#ccc">${it.mine?T('gone_file'):T('demo_play')}</p><button class="back-big center" data-pclose><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 5l-7 7 7 7"/></svg><span>${T('back_l')}</span></button></div></div></div>
  <div class="pbar"><button class="btn" id="pPlay" style="min-width:60px">❚❚</button><div class="track"><i id="pTrack"></i></div><span class="pv-time" id="pTime">0:00</span></div>`);
 document.body.append(p);lockScroll(true);
 $('#pClose').onclick=closePlayer;$('#pClose').focus();
 if(!src){let t=0,on=true;pt=setInterval(()=>{if(!on)return;t++;$('#pTrack').style.width=Math.min(100,t/1.2)+'%';$('#pTime').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')},1000);
  $('#pPlay').onclick=()=>{on=!on;$('#pPlay').textContent=on?'❚❚':'▶'}}
}
function closePlayer(){clearInterval(pt);const v=$('#player video');if(v)v.pause();const p=$('#player');if(p){p.remove();lockScroll(false)}}

/* ---------- 15. Recherche ---------- */
$('#bSearch').onclick=()=>{
 const s=document.createElement('div');s.className='srch';s.id='srch';
 s.innerHTML=`<div class="wrap" style="padding-top:14px"><div style="display:flex;gap:8px"><label class="sbox" style="flex:1"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 6 6"/></svg><input id="q" type="search" placeholder="${esc(T('search_ph'))}" aria-label="${T('search')}"></label><button class="btn" id="qx">${T('close')}</button></div><div class="sres" id="qr"></div></div>`;
 document.body.append(s);lockScroll(true);const q=$('#q');q.focus();
 const run=()=>{const v=q.value.trim().toLowerCase();
  const r=all().filter(i=>!v||[i.t,i.g,gen(i.g),syn(i),chName(i.ch),i.ownerName].join(' ').toLowerCase().includes(v));
  const tl=v?TALENTS.filter(t=>[t.n,t.city,role(t)].join(' ').toLowerCase().includes(v)):[];
  $('#qr').innerHTML=(tl.length?`<h3>${T('in_talents')}</h3><div class="people">${tl.map(t=>peopleChip(t.id,role(t))).join('')}</div>`:'')+`<h3>${T('in_titles')}</h3><div class="sgrid">${r.map(i=>card(i)).join('')||`<p class="note">${T('no_result')}</p>`}</div>`};
 q.oninput=run;run();$('#qx').onclick=closeSearch;
};
function closeSearch(){const s=$('#srch');if(s){s.remove();if(!$('#ovl'))lockScroll(false)}}

/* ---------- 16. Comptes et publication ----------
   Profil PUBLIC (users) : nom public, type de compte, ville, photo, bio — jamais de coordonnées.
   Coordonnées PRIVÉES (contacts) : nom complet, téléphone, e-mail, WhatsApp — lues seulement par le compte lui-même et le back-office.
   Identifiants (auth) : téléphone + empreinte du mot de passe, gardés à part (en production : Supabase Auth). */
async function hash(p){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('gabao:'+p));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return 'x'+btoa(unescape(encodeURIComponent(p)))}}
const myContact=()=>{const u=me();return u?(store.get('contacts',[]).find(c=>c.id===u.id)||{}):{}};
/* Réduit une image (photo, logo, affiche) ; avec Supabase, le fichier est envoyé dans le stockage */
async function shrink(file,max=360,bucket='avatars'){
 if(!file||!file.size)return '';
 if(GM.DB.on){const url=await GM.DB.upload(bucket,file);if(url)return url}
 return new Promise(r=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');const sc=Math.min(1,max/Math.max(im.width,im.height));c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',.82))};im.onerror=()=>r('');im.src=fr.result};fr.onerror=()=>r('');fr.readAsDataURL(file)});
}
const ROLES=[['viewer','a_viewer','👤'],['filmmaker','a_maker','🎬'],['artist','a_artist','🎤'],['channel','a_chan','📺'],['radio','a_radio','📻'],['provider','a_provider','🎉']];
const svcItems=cat=>SERVICES[cat].items;
const svcName=it=>lang==='en'?it.n_en:it.n;
const svcUnit=it=>lang==='en'?it.u_en:it.u;
const svcFind=id=>Object.values(SERVICES).flatMap(c=>c.items).find(i=>i.id===id);
let accMode='login';
function avatarHTML(u,cls='pav'){return `<span class="${cls}">${u&&u.photo?`<img src="${esc(u.photo)}" alt="">`:esc(((u&&u.name)||'?').trim()[0].toUpperCase())}</span>`}
function regForm(){
 const opt=(arr)=>arr.map(a=>`<option value="${a[0]}">${esc(lang==='en'?a[2]:a[1])}</option>`).join('');
 return `<form class="f glass reg" id="fAuth" novalidate>
  <fieldset class="rtype"><legend>${T('a_type')}</legend><div class="roles">${ROLES.map(([v,l,ic],i)=>`<label class="role"><input type="radio" name="role" value="${v}"${i?'':' checked'}><span class="ri">${ic}</span><b>${T(l)}</b><small>${v==='viewer'?(FEES.signupViewer?fcfa(FEES.signupViewer):T('free')):fcfa(FEES.signupPro)}</small></label>`).join('')}</div></fieldset>
  <div class="rg" data-for="artist"><div class="two"><label>${T('a_artist_type')}<select name="sub">${opt(ARTIST_TYPES)}</select></label><label class="hide" id="lArt">${T('f_arts')}<select name="art">${opt(ARTS)}</select></label></div></div>
  <div class="rg" data-for="provider"><div class="seg"><label><input type="radio" name="cat" value="event" checked> ${SERVICES.event.icon} ${T('svc_event')}</label><label><input type="radio" name="cat" value="choreo"> ${SERVICES.choreo.icon} ${T('svc_choreo')}</label></div>
   <p class="note" style="margin:0">${T('a_offers_h')}</p><div class="offers" id="regOffers">${offerRows('event',{})}</div></div>
  <label class="rg" data-for="filmmaker artist channel radio provider"><span id="lPub">${T('a_pub_maker')}</span><input name="pub" maxlength="60" autocomplete="organization"></label>
  <div class="rg two" data-for="radio"><label>${T('r_freq')}<input name="freq" maxlength="12" placeholder="98.2"></label><label>${T('r_stream')}<input name="stream" type="url" placeholder="https://…/stream.mp3"></label></div>
  <label class="rg" data-for="channel radio">${T('a_logo')}<input name="logo" type="file" accept="image/*"></label>
  <label class="rg" data-for="filmmaker artist channel radio provider">${T('a_bio')}<textarea name="bio" maxlength="500" placeholder="${esc(T('a_bio_ph'))}"></textarea></label>
  <label>${T('a_photo')}<input name="photo" type="file" accept="image/*"></label>
  <fieldset class="priv"><legend>🔒 ${T('a_private')}</legend><p class="note" style="margin:0 0 4px">${T('a_private_x')}</p>
   <label>${T('a_name')}<input name="name" required autocomplete="name"></label>
   <div class="two"><label>${T('a_phone')}<input name="phone" inputmode="tel" required placeholder="074 12 34 56" autocomplete="tel"></label><label>${T('a_wa')}<input name="wa" inputmode="tel" placeholder="${esc(T('a_wa_ph'))}"></label></div>
   <label>${T('a_email')}<input name="email" type="email" autocomplete="email" placeholder="nom@exemple.com"></label>
   <div class="two"><label>${T('a_prov')}<select name="prov">${PROVINCES.map(([p,c])=>`<option value="${esc(p)}" data-c="${esc(c)}">${esc(p)}</option>`).join('')}</select></label><label>${T('a_city')}<input name="city" value="Libreville" autocomplete="address-level2"></label></div>
  </fieldset>
  <label>${T('a_pw')}<input name="pw" type="password" minlength="6" required autocomplete="new-password"></label>
  <label class="chk"><input type="checkbox" name="ok" required> <span>${T('a_consent')}</span></label>
  <p class="note fee" id="regFee"></p>
  <p id="authErr" class="note" style="color:#ff7a7a;margin:0" role="alert"></p>
  <button class="btn pri">${T('a_go_reg')}</button>
  <button type="button" class="btn" id="swap">${T('a_swap_login')}</button></form>`;
}
function offerRows(cat,cur){return svcItems(cat).map(it=>`<label class="orow"><input type="checkbox" name="o_${it.id}"${cur[it.id]?' checked':''}><span>${esc(svcName(it))}<small>${T('per')} ${esc(svcUnit(it))}</small></span><input name="p_${it.id}" type="number" min="1000" step="500" inputmode="numeric" placeholder="FCFA" value="${cur[it.id]||''}" aria-label="${esc(T('price'))}"></label>`).join('')}
function regSync(){
 const f=$('#fAuth.reg');if(!f)return;const r=f.role.value;
 $$('#fAuth .rg').forEach(x=>x.classList.toggle('hide',!x.dataset.for.split(' ').includes(r)));
 $('#lPub').textContent=T({filmmaker:'a_pub_maker',artist:'a_pub_artist',channel:'a_chan_name',radio:'a_radio_name',provider:'a_prov_name'}[r]||'a_pub_maker');
 $('#lArt').classList.toggle('hide',!(r==='artist'&&f.sub.value==='arts_deco'));
 $('#regFee').innerHTML=r==='viewer'?T('fee_viewer'):T('fee_pro',{p:'<b>'+fcfa(FEES.signupPro)+'</b>',n:'<b>'+esc(PAYNUM.airtelShow)+'</b>'});
}
function renderAccount(){
 const u=me();const box=$('#accBox');
 if(!u){
  box.innerHTML=accMode==='login'?`<div class="vhead"><h1>${T('login')}</h1><p class="lead">${T('login_lead')}</p></div>
  <form class="f glass" id="fAuth">
   <label>${T('a_phone')}<input name="phone" inputmode="tel" required placeholder="074 12 34 56" autocomplete="tel"></label>
   <label>${T('a_pw')}<input name="pw" type="password" minlength="6" required autocomplete="current-password"></label>
   <p id="authErr" class="note" style="color:#ff7a7a;margin:0" role="alert"></p>
   <button class="btn pri">${T('a_go_login')}</button>
   <button type="button" class="btn" id="swap">${T('a_swap_reg')}</button>
  </form><p class="note">${GM.DB.on?T('a_note_db'):T('a_note')}</p>`
  :`<div class="vhead"><h1>${T('register')}</h1><p class="lead">${T('reg_lead')}</p></div>${regForm()}<p class="note">${GM.DB.on?T('a_note_db'):T('a_note')}</p>`;
  regSync();return;
 }
 const tx=store.get('tx',[]).filter(t=>t.u===u.id);const mine=ups.filter(v=>v.owner===u.id);
 const bought=(buys[u.id]||[]).map(find).filter(Boolean);const c=myContact();
 const myReq=sreq.filter(r=>r.u===u.id);
 const stL=s=>`<span class="st st-${s}">${T('st_'+s)}</span>`;
 box.innerHTML=`<div class="me-head">${avatarHTML(u,'pav big')}<div><h1>${esc(pubName(u))}</h1><span class="note">${esc(roleName(u))}${u.city?' · '+esc(u.city):''}</span><div style="margin-top:6px">${active(u)?`<span class="st st-ok">${T('acc_active')}</span>`:`<span class="st st-pending">${T('acc_inactive')}</span>`}</div></div></div>
 ${!active(u)?`<div class="glass panel act-box"><b>${T('act_t')}</b><p class="note" style="margin:4px 0 10px">${T('act_x',{p:fcfa(FEES.signupPro)})}</p>${tx.some(t=>t.kind==='signup'&&t.status==='pending')?`<p class="note">⏳ ${T('act_pending')}</p>`:`<button class="btn pri" id="activate" style="width:100%">${T('act_btn',{p:fcfa(FEES.signupPro)})}</button>`}</div>`:''}
 <div class="glass panel privbox"><h2 class="ttl" style="font-size:17px">🔒 ${T('a_private')}</h2><p class="note" style="margin:4px 0 10px">${T('a_private_me')}</p>
  <dl class="kv"><dt>${T('a_name')}</dt><dd>${esc(c.full||'—')}</dd><dt>${T('a_phone')}</dt><dd>${esc(c.phone||'—')}</dd><dt>${T('a_wa')}</dt><dd>${esc(c.wa||'—')}</dd><dt>${T('a_email')}</dt><dd>${esc(c.email||'—')}</dd><dt>${T('a_prov')}</dt><dd>${esc([c.prov,c.city].filter(Boolean).join(' · ')||'—')}</dd></dl></div>
 <div class="stat"><div><span class="note">${T('pass')}</span><b>${hasPass(u)?T('active'):T('no')}</b><span class="note">${hasPass(u)?T('until',{d:fmtD(passes[u.id])}):''}</span></div><div><span class="note">${T('purchases')}</span><b>${bought.length}</b></div><div><span class="note">${T('payments')}</span><b>${tx.length}</b></div></div>
 ${!hasPass(u)?`<button class="btn pri" id="buyPass" style="width:100%;margin-bottom:16px">${T('take_pass',{p:fcfa(PASS.price),d:PASS.days})}</button>`:''}
 ${isCreator(u)?`<h2 class="ttl">${T('creator_space')}</h2><div class="stat"><div><span class="note">${T('videos')}</span><b>${mine.length}</b></div><div><span class="note">${T('views')}</span><b>${mine.reduce((s,v)=>s+(views[v.id]||0),0)}</b></div><div><span class="note">${T('net_rev')}</span><b style="white-space:nowrap;font-size:18px">${fcfa(mine.reduce((s,v)=>s+(v.rev||0),0))}</b></div></div><p class="note">${T('commission_x',{c:FEES.commission})}</p>
  <div class="acts" style="margin-top:0"><button class="btn" data-go="vPublish">${T('publish')}</button>${u.role==='channel'||mine.some(live)?`<button class="btn" data-ch="${esc(u.id)}">${T('my_channel')}</button>`:''}</div>`:''}
 ${u.role==='provider'?`<h2 class="ttl">${T('my_offers')}</h2><form class="f glass" id="fOffers"><div class="seg"><label><input type="radio" name="cat" value="event"${u.cat!=='choreo'?' checked':''}> ${T('svc_event')}</label><label><input type="radio" name="cat" value="choreo"${u.cat==='choreo'?' checked':''}> ${T('svc_choreo')}</label></div><div class="offers" id="accOffers">${offerRows(u.cat||'event',u.offers||{})}</div><button class="btn pri">${T('save')}</button></form>`:''}
 ${u.role==='radio'?`<h2 class="ttl">${T('my_radio')}</h2><form class="f glass" id="fRadio"><label>${T('a_radio_name')}<input name="pub" value="${esc(u.chan||'')}" required></label><div class="two"><label>${T('r_freq')}<input name="freq" value="${esc((u.radio||{}).f||'')}"></label><label>${T('a_city')}<input name="city" value="${esc(u.city||'')}"></label></div><label>${T('r_stream')}<input name="stream" type="url" value="${esc((u.radio||{}).stream||'')}" placeholder="https://…/stream.mp3"></label><label>${T('r_genre')}<input name="g" value="${esc((u.radio||{}).g||'')}"></label><button class="btn pri">${T('save')}</button><p class="note" style="margin:0">${T('r_stream_x')}</p></form>`:''}
 ${myReq.length?`<h2 class="ttl">${T('my_requests')}</h2><div class="list">${myReq.map(r=>{const it=svcFind(r.item);return `<div class="li"><div class="tx">${esc(it?svcName(it):r.item)}<small>${esc(fmtD(r.date||r.at))} · ${esc(r.city||'')} · ${fcfa(r.fee)}</small></div>${stL(r.status)}${r.status==='attente_paiement'||r.status==='impaye'?`<button class="btn sm pri" data-sreqpay="${esc(r.id)}">${T('pay_fee')}</button>`:''}</div>`}).join('')}</div>`:''}
 <h2 class="ttl">${T('unlocked')}</h2><div class="list">${bought.map(i=>`<button class="li" data-open="${esc(i.id)}"><div class="th">${pic(i,300,450)}</div><div class="tx">${esc(i.t)}<small>${esc(gen(i.g)||'')}</small></div>${b18(i)}</button>`).join('')||`<p class="note">${T('no_buy')}</p>`}</div>
 <h2 class="ttl">${T('history')}</h2><div class="list">${tx.map(t=>`<div class="li"><div class="tx">${esc(t.lab)}<small>${fmtD(t.at)} · ${opName(t.op)} · ${esc(t.ref)}${t.txref?' · '+esc(t.txref):''}</small></div><b style="white-space:nowrap">${fcfa(t.amt)}</b>${stL(t.status==='ok'?'ok':t.status==='pending'?'pending':'rejected')}</div>`).join('')||`<p class="note">${T('no_pay')}</p>`}</div>
 <button class="btn" id="logout" style="width:100%">${T('logout')}</button>`;
}
function renderPublish(){
 const u=me();const g=$('#pubGate'),f=$('#fPub');
 if(!u){g.innerHTML=`<div class="empty" style="margin:0 0 16px">${T('pub_login')} <button class="btn pri" data-go="vAccount" style="margin-top:10px">${T('a_go_login')}</button></div>`;f.classList.add('hide')}
 else if(!isCreator(u)){g.innerHTML=`<div class="empty" style="margin:0 0 16px">${u.role==='viewer'?T('pub_viewer'):T('pub_norole')} ${u.role==='viewer'?`<button class="btn" id="upgrade" style="margin-top:10px">${T('pub_upgrade')}</button>`:''}</div>`;f.classList.add('hide')}
 else if(!active(u)){g.innerHTML=`<div class="empty" style="margin:0 0 16px">${T('pub_inactive',{p:fcfa(FEES.signupPro)})} <button class="btn pri" id="activate" style="margin-top:10px">${T('act_btn',{p:fcfa(FEES.signupPro)})}</button></div>`;f.classList.add('hide')}
 else{g.innerHTML=`<p class="note">${T('pub_as')} <b>${esc(pubName(u))}</b>.</p><div class="feebar glass">${T('pub_fee',{p:'<b>'+fcfa(FEES.publish)+'</b>',n:'<b>'+esc(PAYNUM.airtelShow)+'</b>'})}<br><span class="note">${T('pub_fee_x',{c:FEES.commission})}</span></div>`;f.classList.remove('hide')}
 const mine=u?ups.filter(v=>v.owner===u.id):[];
 $('#myUploads').innerHTML=mine.length?`<h2 class="ttl big">${T('pub_mine')}</h2><div class="list">${mine.map(v=>`<div class="li"><div class="th">${pic(v,300,450)}</div><div class="tx">${esc(v.t)} ${b18(v)}<small>${v.price?fcfa(v.price):T('free')} · ${T('n_views',{n:views[v.id]||0})} · ${T('n_sales',{n:v.sales||0})}${v.rel?' · 📅 '+fmtD(v.rel):''}</small><span class="st st-${v.status}">${T('vs_'+v.status)}</span></div>${v.status==='paiement'||v.status==='impaye'?`<button class="btn sm pri" data-pubpay="${esc(v.id)}">${T('pay_fee')}</button>`:''}<button class="btn sm" data-del="${esc(v.id)}">${T('pub_remove')}</button></div>`).join('')}</div>`:'';
}
function payPublish(v){payOpen({kind:'publish',id:v.id,amt:FEES.publish,label:T('pay_publish',{t:v.t}),sub:T('pay_publish_x')})}
function payActivate(){const u=me();payOpen({kind:'signup',amt:FEES.signupPro,label:T('pay_signup'),sub:roleName(u)})}

/* ---------- 20. Services : événementiel et chorégraphie ----------
   Le client ne voit JAMAIS les coordonnées du prestataire. Il envoie sa demande à Gabao Movies,
   paie les frais de mise en relation, puis Gabao Movies met en contact client et prestataire (back-office). */
let svcTab='event';
const initials=n=>String(n||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
function providers(){
 const uu=users.filter(u=>u.role==='provider'&&active(u)&&u.offers&&Object.keys(u.offers).length).map((u,i)=>({id:u.id,n:pubName(u),cat:u.cat,city:u.city,pal:[CH_COL[i%CH_COL.length],'#fcd116'],offers:u.offers,x:u.bio,photo:u.photo,user:1,isNew:Date.now()-(u.at||0)<14*DAY}));
 return [...uu,...PROVIDERS];
}
const svcFee=price=>price?Math.max(FEES.serviceMin,Math.round(price*FEES.servicePct/100/100)*100):FEES.serviceAuto;
function renderServices(){
 const P=providers();
 $('#svcTabs').innerHTML=['event','choreo'].map(k=>`<button role="tab" aria-selected="${k===svcTab}" data-svc="${k}"><span class="si">${SERVICES[k].icon}</span><b>${T('svc_'+k)}</b><small>${T('svc_'+k+'_x')}</small></button>`).join('');
 $('#svcList').innerHTML=svcItems(svcTab).map(it=>{
  const offers=P.filter(p=>p.offers[it.id]).sort((a,b)=>a.offers[it.id]-b.offers[it.id]);
  return `<section class="svc glass rv"><header><div><h3>${esc(svcName(it))}</h3><span class="note">${offers.length?T('svc_from',{p:fcfa(offers[0].offers[it.id]),u:svcUnit(it)}):T('svc_none')}</span></div><button class="btn sm pri" data-sreq="${it.id}">${T('svc_auto')}</button></header>
  <div class="prov-rail">${offers.map(p=>`<article class="prov" style="--pc:${p.pal[0]}"><div class="pvh">${p.photo?`<span class="pav"><img src="${esc(p.photo)}" alt=""></span>`:`<span class="pav" style="background:${p.pal[0]}">${esc(initials(p.n))}</span>`}<div><b>${esc(p.n)}</b><small>📍 ${esc(p.city||'Gabon')}${p.r?` · ★ ${p.r.toLocaleString(LOC())}`:''}${p.isNew?` · <span class="cnew in">${T('new_badge')}</span>`:''}</small></div></div>${p.x?`<p>${esc(p.x)}</p>`:''}<div class="pvf"><span><b>${fcfa(p.offers[it.id])}</b><small> / ${esc(svcUnit(it))}</small></span><button class="btn sm" data-sreq="${it.id}" data-pv="${esc(p.id)}">${T('svc_ask')}</button></div></article>`).join('')||`<p class="note" style="margin:0">${T('svc_none_x')}</p>`}</div></section>`}).join('');
 rv();
}
function openSreq(item,pvId){
 const u=me();if(!u){toast(T('svc_login'));show('vAccount');return}
 const it=svcFind(item);const pv=pvId?providers().find(p=>p.id===pvId):null;const price=pv?pv.offers[item]:0;const fee=svcFee(price);const c=myContact();
 const today=new Date();const min=today.toISOString().slice(0,10);
 modal(`${backBtn()}<div class="pad" style="position:relative;padding-top:64px"><button class="x" data-close aria-label="${T('close')}">×</button>
 ${(()=>{const cat=SERVICES.choreo.items.includes(it)?'choreo':'event';return `<span class="note" style="font-family:var(--hud);letter-spacing:1px;color:var(--y)">${SERVICES[cat].icon} ${esc(T('svc_'+cat).toUpperCase())}</span>`})()}
 <h3 style="margin:4px 50px 6px 0">${esc(svcName(it))}</h3>
 <p class="note" style="margin:0 0 10px">${pv?T('sreq_with',{n:'<b>'+esc(pv.n)+'</b>',p:fcfa(price),u:esc(svcUnit(it))}):T('sreq_auto')}</p>
 <ol class="how"><li>${T('how1')}</li><li>${T('how2',{p:'<b>'+fcfa(fee)+'</b>'})}</li><li>${T('how3')}</li></ol>
 <form class="f" id="fSreq" style="padding:0;border:0;background:none;max-width:none">
  <input type="hidden" name="item" value="${esc(item)}"><input type="hidden" name="pv" value="${esc(pvId||'')}">
  <div class="two"><label>${T('sr_date')}<input name="date" type="date" min="${min}" required></label><label>${T('sr_time')}<input name="time" type="time" value="18:00"></label></div>
  <div class="two"><label>${T('a_city')}<input name="city" required value="${esc(c.city||u.city||'Libreville')}"></label><label>${T('sr_place')}<input name="place" placeholder="${esc(T('sr_place_ph'))}"></label></div>
  <label>${T('sr_guests')}<input name="guests" type="number" min="1" inputmode="numeric" placeholder="ex. 150"></label>
  <label>${T('sr_details')}<textarea name="details" maxlength="800" placeholder="${esc(T('sr_details_ph'))}"></textarea></label>
  <label>${T('sr_phone')}<input name="phone" inputmode="tel" value="${esc(c.phone||'')}" required></label>
  <p class="note" style="margin:0">🔒 ${T('sr_private')}</p>
  <div class="feebar glass"><span>${T('sr_fee')}</span><b>${fcfa(fee)}</b></div>
  <button class="btn pri">${T('sr_send',{p:fcfa(fee)})}</button></form></div>`);
}
function sreqSubmit(d){
 const u=me();const it=svcFind(d.item);const pv=d.pv?providers().find(p=>p.id===d.pv):null;const price=pv?pv.offers[d.item]:0;
 const ph=String(d.phone||'').replace(/\D/g,'').replace(/^241/,'');if(!okPhone(ph)){toast(T('a_bad_phone'));return}
 const r={id:'sr'+Date.now(),u:u.id,uname:pubName(u),item:d.item,cat:SERVICES.choreo.items.includes(it)?'choreo':'event',pv:d.pv||'',pvName:pv?pv.n:'',price,fee:svcFee(price),date:d.date?new Date(d.date+'T'+(d.time||'18:00')).getTime():0,city:String(d.city||'').trim(),place:String(d.place||'').trim(),guests:+d.guests||0,details:String(d.details||'').trim(),phone:ph,status:'attente_paiement',at:Date.now()};
 sreq.unshift(r);GM.DB.put('sreq',r);paySreq(r);
}
function paySreq(r){const it=svcFind(r.item);payOpen({kind:'service',id:r.id,amt:r.fee,label:T('pay_sreq',{s:it?svcName(it):r.item}),sub:r.pvName?T('sreq_with_s',{n:r.pvName}):T('sreq_auto_s')})}

/* ---------- 21. Radio en ligne ---------- */
function radioList(){
 const uu=users.filter(u=>u.role==='radio'&&active(u)).map((u,i)=>({id:u.id,n:pubName(u),f:(u.radio||{}).f,city:u.city,g:(u.radio||{}).g||u.bio,stream:(u.radio||{}).stream,logo:u.logo||u.photo,pal:[CH_COL[i%CH_COL.length],'#fcd116'],user:1}));
 return [...uu,...RADIOS.map(r=>({...r,stream:((CONFIG.radioStreams||{})[r.id])||r.stream}))];
}
/* Adresses de flux d'une radio : une adresse ou une liste (essayées dans l'ordre) ; https obligatoire */
const streamsOf=r=>[].concat(r.stream||[]).map(s=>String(s).trim()).filter(s=>/^https:\/\//.test(s));
let radioOn=null;
function renderRadio(){
 $('#radioList').innerHTML=radioList().map(r=>`<article class="radio glass rv${radioOn===r.id?' on':''}" style="--rc:${r.pal[0]};--ry:${r.pal[1]}"><div class="rlogo">${r.logo?`<img src="${esc(r.logo)}" alt="">`:`<span>${esc(initials(r.n))}</span>`}<i class="rwave"></i></div><div class="rinfo"><b>${esc(r.n)}</b><small>${r.f?`<span class="fm">FM ${esc(r.f)}</span> · `:''}📍 ${esc(r.city||'Gabon')}</small><p>${esc(r.g||'')}</p></div><button class="rplay" data-radio="${esc(r.id)}" aria-label="${esc((radioOn===r.id?T('r_stop'):T('r_listen'))+' '+r.n)}">${radioOn===r.id?ICON_PAUSE:ICON_PLAY}</button>${streamsOf(r).length||r.q?'':(r.web?`<a class="tag kt rdemo" href="${esc(r.web)}" target="_blank" rel="noopener noreferrer">${T('r_site')}</a>`:`<span class="tag kt rdemo">${T('r_demo')}</span>`)}</article>`).join('');
 const u=me();$('#radioCta').innerHTML=u&&u.role==='radio'?`<button class="btn" data-go="vAccount">${T('my_radio')}</button>`:`<button class="btn" data-go="vAccount">${T('r_join')}</button>`;
 rv();
}
/* Recherche d'un flux public dans l'annuaire ouvert Radio Browser (https uniquement), gardée 3 jours */
const RB=['de1','nl1','at1'].map(s=>`https://${s}.api.radio-browser.info`);
async function findStreams(r){
 const key='rb_'+r.id,c=DB.local.get(key,null);
 if(c&&c.at>Date.now()-864e5*3&&c.urls&&c.urls.length)return c.urls;
 for(const h of RB){
  try{
   const res=await fetch(`${h}/json/stations/search?name=${encodeURIComponent(r.q)}&${r.cc?'countrycode='+r.cc+'&':''}hidebroken=true&order=clickcount&reverse=true&limit=20`);
   if(!res.ok)continue;
   const re=new RegExp(r.m||r.q.replace(/[^\w ]/g,'.?'),'i');
   const U=[...new Set((await res.json()).filter(s=>re.test(s.name)).map(s=>s.url_resolved||s.url).filter(x=>/^https:\/\//.test(x)))].slice(0,4);
   if(U.length)DB.local.set(key,{at:Date.now(),urls:U});
   return U;
  }catch(e){}
 }
 return [];
}
async function radioPlay(id){
 if(radioOn===id){radioStop();return}
 const r=radioList().find(x=>x.id===id);if(!r)return;
 let S=streamsOf(r);
 if(!S.length&&r.q){toast(T('r_search'));S=await findStreams(r)}
 if(!S.length){toast(T('r_nostream'));return}
 const a=$('#radioAudio');let n=0;
 const fail=k=>{if(radioOn!==id||k!==n)return;if(++n<S.length)go();else{toast(T('r_fail'));radioStop()}};
 const go=()=>{const k=n;a.onerror=()=>fail(k);a.src=S[k];a.play().catch(()=>fail(k))};
 radioOn=id;$('#radioBar').classList.remove('hide');$('#radioNow').innerHTML=`<span class="dot-live"></span><b>${esc(r.n)}</b><small>${r.f?'FM '+esc(r.f)+' · ':''}${T('now_playing')}</small>`;
 go();
 if(curView==='vRadio')renderRadio();
}
function radioStop(){const a=$('#radioAudio');a.pause();a.removeAttribute('src');a.load();radioOn=null;$('#radioBar').classList.add('hide');if(curView==='vRadio')renderRadio()}

/* ---------- 22. Chat entre inscrits ----------
   Salons publics + messages privés. Les numéros de téléphone et e-mails tapés dans un message sont masqués
   automatiquement : la mise en relation passe par Gabao Movies. */
let chatRoom='general';
const ROOMS=[['general','💬'],['cinema','🎬'],['musique','🎵'],['arts','🎨'],['services','🎉']];
const dmId=uid=>'dm:'+[me().id,uid].sort().join(':');
const dmOther=room=>room.slice(3).split(':').find(x=>x!==me().id);
const canSee=m=>!m.room.startsWith('dm:')||(me()&&m.room.split(':').includes(me().id));
function maskContacts(s){let n=0;s=s.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g,()=>(n++,'['+T('masked_mail')+']')).replace(/\+?(?:\d[\s.\-]?){7,}\d/g,m=>(m.replace(/\D/g,'').length>=8?(n++,'['+T('masked_tel')+']'):m));return [s,n]}
function chatUnread(){const u=me();if(!u)return 0;const seen=store.get('chatSeen_'+u.id,0);return chat.filter(m=>m.at>seen&&m.u!==u.id&&canSee(m)).length}
function chatBadge(){const n=chatUnread();$$('[data-v="vChat"] .nb,[data-go="vChat"] .nb').forEach(x=>{x.textContent=n>99?'99+':n;x.classList.toggle('hide',!n||curView==='vChat')})}
function renderChat(){
 const u=me();const box=$('#chatBox');
 if(!u){box.innerHTML=`<div class="empty" style="margin:0">${T('chat_login')} <button class="btn pri" data-go="vAccount" style="margin-top:10px">${T('a_go_login')}</button></div>`;return}
 store.set('chatSeen_'+u.id,Date.now());chatBadge();
 const dms=[...new Set(chat.filter(m=>m.room.startsWith('dm:')&&canSee(m)).map(m=>m.room))];
 if(chatRoom.startsWith('dm:')&&!dms.includes(chatRoom))dms.unshift(chatRoom);
 const q=($('#chatQ')||{}).value||'';
 const members=users.filter(x=>x.id!==u.id&&active(x)&&(!q||pubName(x).toLowerCase().includes(q.toLowerCase())));
 const other=chatRoom.startsWith('dm:')?users.find(x=>x.id===dmOther(chatRoom)):null;
 const title=other?pubName(other):T('room_'+chatRoom);
 box.innerHTML=`<div class="chat glass"><aside class="chat-side">
  <p class="clab">${T('chat_rooms')}</p>${ROOMS.map(([k,ic])=>`<button class="croom${chatRoom===k?' on':''}" data-room="${k}"><span>${ic}</span>${T('room_'+k)}</button>`).join('')}
  ${dms.length?`<p class="clab">${T('chat_dms')}</p>${dms.map(r=>{const o=users.find(x=>x.id===dmOther(r));return o?`<button class="croom${chatRoom===r?' on':''}" data-room="${esc(r)}">${avatarHTML(o,'pav xs')}${esc(pubName(o))}</button>`:''}).join('')}`:''}
  <p class="clab">${T('chat_members')}</p><input id="chatQ" class="cq" type="search" placeholder="${esc(T('chat_search'))}" value="${esc(q)}">
  <div class="cmembers">${members.slice(0,60).map(m=>`<button class="croom" data-dm="${esc(m.id)}" title="${esc(T('chat_dm'))}">${avatarHTML(m,'pav xs')}<span>${esc(pubName(m))}<small>${esc(roleName(m))}</small></span></button>`).join('')||`<p class="note" style="margin:4px 8px">${T('chat_nomember')}</p>`}</div>
 </aside><section class="chat-main"><header><b>${other?avatarHTML(other,'pav xs'):ROOMS.find(r=>r[0]===chatRoom)?.[1]||'💬'} ${esc(title)}</b><small>${other?esc(roleName(other)):T('room_'+chatRoom+'_x')}</small></header>
  <div class="msgs" id="msgs"></div>
  <form id="fChat" class="cform"><input name="m" maxlength="1000" autocomplete="off" placeholder="${esc(T('chat_ph'))}" aria-label="${esc(T('chat_ph'))}" required><button class="btn pri" aria-label="${esc(T('chat_send'))}"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M3 20 21 12 3 4v6l12 2-12 2z"/></svg></button></form>
  <p class="note cnote">🔒 ${T('chat_rule')}</p></section></div>`;
 renderMsgs();
}
function renderMsgs(){
 const el=$('#msgs');if(!el)return;const u=me();
 const L=chat.filter(m=>m.room===chatRoom).sort((a,b)=>a.at-b.at).slice(-200);
 let lastDay='';
 el.innerHTML=L.map(m=>{const day=fmtD(m.at,{weekday:'long',day:'numeric',month:'long'});const sep=day!==lastDay?`<div class="dsep"><span>${esc(day)}</span></div>`:'';lastDay=day;const w=users.find(x=>x.id===m.u)||{name:m.name};const mine=m.u===u.id;
  return `${sep}<div class="msg${mine?' me':''}">${mine?'':avatarHTML(w,'pav xs')}<div class="bub"><span class="who">${esc(mine?T('you'):pubName(w)||m.name)}<small>${esc(roleName(w))} · ${esc(fmtT(m.at))}</small></span><p>${esc(m.txt)}</p>${mine?`<button class="cdel" data-cdel="${esc(m.id)}" aria-label="${esc(T('delete'))}">×</button>`:''}</div></div>`}).join('')||`<p class="note cempty">${T('chat_empty')}</p>`;
 el.scrollTop=el.scrollHeight;
}
function chatSend(f){
 const u=me();if(!u)return;let txt=String(f.m.value).trim();if(!txt)return;
 const [clean,n]=maskContacts(txt);if(n)toast(T('chat_masked'));
 const m={id:'m'+Date.now()+Math.random().toString(36).slice(2,6),room:chatRoom,u:u.id,name:pubName(u),txt:clean,at:Date.now()};
 GM.DB.put('chat',m);let c=store.get('chat',[]);if(c.length>1500){c=c.slice(0,1500);store.set('chat',c)}chat=c;f.reset();renderMsgs();f.m.focus();
}
GM.DB.sub('chat',()=>{chat=store.get('chat',[]);if(curView==='vChat'){renderMsgs();store.set('chatSeen_'+(me()||{}).id,Date.now())}chatBadge()});
/* Données modifiées ailleurs (autre onglet, back-office, temps réel) : on recharge et on réaffiche sans gêner la saisie */
let rfT;['users','ups','tx','sreq'].forEach(k=>GM.DB.sub(k,()=>{reload();avatar();clearTimeout(rfT);rfT=setTimeout(()=>{if(document.activeElement&&document.activeElement.matches('input,textarea,select')||$('#ovl'))return;const r={vRadio:renderRadio,vServices:renderServices,vAccount:renderAccount,vPublish:renderPublish}[curView];if(r)r()},150)}));

/* ---------- 23. Contrôle d'âge 18+ ---------- */
const ageOK=()=>store.get('age18',0)>Date.now();
let ageCb=null;
function ageGate(cb){
 ageCb=cb;$('#ageBox')?.remove();if(pvSide)pvSide.pause();
 const d=document.createElement('div');d.id='ageBox';d.className='ovl age-ovl';
 d.innerHTML=`<div class="sheet age" role="alertdialog" aria-modal="true" aria-labelledby="ageT"><div class="pad" style="text-align:center"><div class="big18">18+</div><h3 id="ageT">${T('age_t')}</h3><p>${T('age_x')}</p><div class="acts"><button class="btn pri" data-age="1">${T('age_yes')}</button><button class="btn" data-age="0">${T('age_no')}</button></div><p class="note">${T('age_note')}</p></div></div>`;
 document.body.append(d);d.querySelector('[data-age="1"]').focus();
}
function ageAnswer(ok){$('#ageBox')?.remove();const c=ageCb;ageCb=null;if(ok){store.set('age18',Date.now()+30*DAY);c&&c()}}

/* ---------- Sous-menu Services du dock ---------- */
function toggleSubmenu(b){
 if($('#submenu')){closeSubmenu();return}
 const r=b.getBoundingClientRect();const m=document.createElement('div');m.id='submenu';m.className='submenu glass';m.setAttribute('role','menu');
 m.innerHTML=['event','choreo'].map(k=>`<button role="menuitem" data-sub="vServices:${k}"><span>${SERVICES[k].icon}</span><span><b>${T('svc_'+k)}</b><small>${T('svc_'+k+'_x')}</small></span></button>`).join('');
 document.body.append(m);const w=m.offsetWidth;m.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';m.style.bottom=(innerHeight-r.top+12)+'px';m.querySelector('button').focus();
}
function closeSubmenu(){$('#submenu')?.remove()}

/* ---------- 17. Événements ---------- */
document.addEventListener('submit',async e=>{
 const f=e.target;e.preventDefault();const d=Object.fromEntries(new FormData(f));
 if(f.id==='fAuth'){
  const err=m=>{$('#authErr').textContent=m;$('#authErr').scrollIntoView({block:'center',behavior:'smooth'})};
  const phone=String(d.phone||'').replace(/\D/g,'').replace(/^241/,''),h=await hash(d.pw||'');
  if(!okPhone(phone))return err(T('a_bad_phone'));
  if(String(d.pw||'').length<6)return err(T('a_bad_pw'));
  const auth=store.get('auth',[]);
  if(accMode==='login'){
   let id;
   if(GM.DB.on){const r=await GM.DB.signIn(phone,d.pw);if(!r.ok)return err(T('a_bad'));id=r.uid;await GM.DB.pull('users');reload()}
   else{const a=auth.find(x=>x.phone===phone&&x.pw===h);if(!a)return err(T('a_bad'));id=a.id}
   if(!users.some(x=>x.id===id))return err(T('a_bad'));if(users.find(x=>x.id===id).blocked)return err(T('a_blocked'));sid=id;
  }else{
   const r=d.role,pub=String(d.pub||'').trim(),name=String(d.name||'').trim();
   if(name.length<2)return err(T('a_need_name'));
   if(auth.some(x=>x.phone===phone))return err(T('a_exists'));
   if(['channel','radio','provider'].includes(r)&&!pub)return err(T({channel:'a_need_chan',radio:'a_need_radio',provider:'a_need_prov'}[r]));
   if(r==='radio'&&d.stream&&!/^https:\/\//.test(d.stream))return err(T('r_https'));
   const offers={};if(r==='provider'){svcItems(d.cat).forEach(it=>{if(d['o_'+it.id]){offers[it.id]=Math.max(0,+d['p_'+it.id]||0)}});if(!Object.keys(offers).length)return err(T('a_need_offer'));if(Object.values(offers).some(p=>!p))return err(T('a_need_price'))}
   if(!d.ok)return err(T('a_need_consent'));
   let id='u'+Date.now();
   if(GM.DB.on){const s=await GM.DB.signUp(phone,d.pw);if(!s.ok)return err(s.msg);id=s.uid||id}
   const photo=await shrink(f.photo.files[0],320),logo=f.logo?await shrink(f.logo.files[0],320,'logos'):'';
   const shortN=name.split(/\s+/).length>1?name.split(/\s+/)[0]+' '+name.split(/\s+/).slice(-1)[0][0].toUpperCase()+'.':name;
   const u={id,name:r==='viewer'?shortN:(pub||name),role:r,sub:r==='artist'?d.sub:'',art:r==='artist'&&d.sub==='arts_deco'?d.art:'',chan:pub,city:String(d.city||'').trim(),prov:d.prov,photo,logo,bio:String(d.bio||'').trim(),
    cat:r==='provider'?d.cat:'',offers:r==='provider'?offers:undefined,radio:r==='radio'?{f:String(d.freq||'').trim(),stream:String(d.stream||'').trim(),g:''}:undefined,paid:r==='viewer'||!FEES.signupPro,at:Date.now()};
   users.push(u);store.set('users',users);GM.DB.put('users',u);
   auth.push({id,phone,pw:h});store.set('auth',auth);
   GM.DB.put('contacts',{id,full:name,phone,wa:String(d.wa||'').replace(/[^\d+ ]/g,''),email:String(d.email||'').trim(),prov:d.prov,city:String(d.city||'').trim(),at:Date.now()});
   sid=id;
  }
  store.set('sid',sid);avatar();toast(T('welcome',{n:pubName(me())}));renderAccount();renderHome();
  if(accMode!=='login'&&!active(me()))setTimeout(payActivate,500);
  accMode='login';return;
 }
 if(f.id==='fPay'){paySubmit(d);return}
 if(f.id==='fPartner'){GM.DB.put('preq',{id:'pr'+Date.now(),...d,at:Date.now(),status:'new'});f.reset();toast(T('partner_sent'));return}
 if(f.id==='fOffers'){const u=me();const o={};svcItems(d.cat).forEach(it=>{if(d['o_'+it.id]&&+d['p_'+it.id])o[it.id]=+d['p_'+it.id]});u.cat=d.cat;u.offers=o;store.set('users',users);GM.DB.put('users',u);toast(T('saved'));return}
 if(f.id==='fRadio'){const u=me();if(d.stream&&!/^https:\/\//.test(d.stream)){toast(T('r_https'));return}u.chan=String(d.pub).trim();u.name=u.chan;u.city=String(d.city||'').trim();u.radio={f:String(d.freq||'').trim(),stream:String(d.stream||'').trim(),g:String(d.g||'').trim()};store.set('users',users);GM.DB.put('users',u);toast(T('saved'));return}
 if(f.id==='fSreq'){sreqSubmit(d);return}
 if(f.id==='fChat'){chatSend(f);return}
 if(f.id==='fPub'){
  const u=me();const file=f.v.files[0];if(!file){toast(T('pub_need'));return}
  const id='up'+Date.now();blobs[id]=URL.createObjectURL(file);
  const btn=f.querySelector('button.pri');btn.disabled=true;
  const url=GM.DB.on?await GM.DB.upload('videos',file):'';
  const img=await shrink(f.i.files[0],360,'posters');btn.disabled=false;
  const pals=[['#0b3d24','#02160d','#fcd116'],['#1a2350','#05070f','#3a75c4'],['#3b1236','#0b0410','#f2efe6'],['#0e5a6e','#04161c','#fcd116'],['#5b0b3f','#12020c','#fcd116']];
  let rel=0;if(d.rel){const [y,m,dd]=String(d.rel).split('-').map(Number);rel=new Date(y,m-1,dd,20,0).getTime()}
  const price=d.a==='paid'?Math.max(100,+d.p||0):0;
  const it={id,t:String(d.t).trim(),k:d.k,g:String(d.g||'').trim(),s:String(d.s||'').trim(),price,adult:!!price||!!d.adult,y:new Date().getFullYear(),d:'',owner:u.id,ownerName:pubName(u),img,url,m:d.k==='clip'?'clip':['foret','ville','masque','ocean'][ups.length%4],pal:pals[ups.length%5],at:Date.now(),rel,status:FEES.publish?'paiement':(moder()?'attente':'publie')};
  ups.unshift(it);store.set('ups',ups);GM.DB.put('ups',it);f.reset();$('#lPrice').classList.add('hide');renderPublish();renderHome();
  if(FEES.publish)payPublish(it);else toast(T('pub_online',{t:it.t}));
 }
});
document.addEventListener('click',e=>{
 const t=e.target;let b;
 if((b=t.closest('[data-submenu]'))){e.preventDefault();toggleSubmenu(b);return}
 if((b=t.closest('[data-sub]'))){const [v,tab]=b.dataset.sub.split(':');closeSubmenu();if(tab)svcTab=tab;show(v);if(tab&&v==='vServices')renderServices();return}
 if(!t.closest('#submenu'))closeSubmenu();
 if(t.id==='ovl'||t.closest('[data-close]')){close();return}
 if(t.id==='drw'||t.closest('[data-dclose]')){closeDrawer();return}
 if(t.closest('[data-tflip]')){flipCard(t.closest('.tcard'),false);return}
 if((b=t.closest('[data-open]'))){if(b.closest('.pv-pick'))return;closeDrawer();closeSearch();openItem(b.dataset.open);return}
 if((b=t.closest('[data-talent]'))){closeSearch();openTalent(b.dataset.talent);return}
 if((b=t.closest('[data-rel]'))){openRelease(b.dataset.rel);return}
 if((b=t.closest('[data-play]'))){play(b.dataset.play);return}
 if((b=t.closest('[data-pay]'))){payStart(b.dataset.pay);return}
 if((b=t.closest('[data-offer]'))){pay.offer=b.dataset.offer;pay.num=($('#fPay [name=n]')||{}).value;payStep1();return}
 if((b=t.closest('[data-op]'))){pay.op=b.dataset.op;pay.num=($('#fPay [name=n]')||{}).value;payStep1();return}
 if((b=t.closest('[data-pvsel]'))){pvSelect(b.dataset.pvsel,true);return}
 if((b=t.closest('[data-pvopen]'))){startModalPreview(find(b.dataset.pvopen));return}
 if((b=t.closest('[data-fav]'))){const id=b.dataset.fav,on=!favs.includes(id);favs=on?[...favs,id]:favs.filter(x=>x!==id);store.set('favs',favs);$$(`[data-fav="${id}"]`).forEach(x=>{x.classList.toggle('on',on);x.textContent=on?T('mylist_in'):T('mylist_add')});if(curView==='vLib'&&libTab==='list')renderLib();return}
 if((b=t.closest('[data-rem]'))){const id=b.dataset.rem,on=!rems.includes(id);rems=on?[...rems,id]:rems.filter(x=>x!==id);store.set('rem',rems);const r=releases().find(x=>x.id===id);
  $$(`[data-rem="${id}"]`).forEach(x=>{x.classList.toggle('on',on);x.textContent=on?T('reminded'):T('remind')});toast(on?T('remind_on',{t:r.t}):T('remind_off'));return}
 if((b=t.closest('[data-ics]'))){const r=releases().find(x=>x.id===b.dataset.ics);if(r)ics(r);return}
 if((b=t.closest('[data-f]'))){filt=b.dataset.f;renderHome();$('#hero').scrollLeft=0;return}
 if((b=t.closest('[data-dot]'))){const s=$('#hero .slide');$('#hero').scrollTo({left:b.dataset.dot*(s.offsetWidth+14),behavior:'smooth'});return}
 if((b=t.closest('[data-ch]'))){openChannel(b.dataset.ch);return}
 if((b=t.closest('[data-hub]'))){hubTab=b.dataset.hub;renderHub();return}
 if((b=t.closest('[data-cal]'))){const [ctx,dir]=b.dataset.cal.split(':');if(ctx==='hub'){hubMonth=new Date(hubMonth.getFullYear(),hubMonth.getMonth()+(+dir),1);renderHub()}else{agMonth=new Date(agMonth.getFullYear(),agMonth.getMonth()+(+dir),1);renderAgenda()}return}
 if((b=t.closest('[data-day]'))){const k=b.dataset.day;if(b.dataset.ctx==='hub'){agSel=k;const [y,m]=k.split('-').map(Number);agMonth=new Date(y,m-1,1);show('vAgenda')}else{agSel=k&&agSel!==k?k:null;renderAgenda();if(agSel&&innerWidth<900)$('#agList').scrollIntoView({behavior:'smooth',block:'start'})}return}
 if((b=t.closest('[data-lt]'))){libTab=b.dataset.lt;renderLib();return}
 if((b=t.closest('[data-lk]'))){libK=b.dataset.lk;renderLib();return}
 if((b=t.closest('[data-lv]'))){libView=b.dataset.lv;store.set('libView',libView);renderLib();return}
 if((b=t.closest('[data-ak]'))){agK=b.dataset.ak;renderAgenda();return}
 if((b=t.closest('[data-tk]'))){talK=b.dataset.tk;renderTalents();return}
 if((b=t.closest('[data-lang]'))){setLang(b.dataset.lang);return}
 if((b=t.closest('.nav [data-v],[data-go]'))){e.preventDefault();show(b.dataset.v||b.dataset.go);return}
 if(t.closest('[data-menu]')||t.closest('#bMenu')){openDrawer();return}
 if((b=t.closest('.tcard:not(.slot)'))){if(t.closest('a,.pv-pick'))return;flipCard(b);return}
 if(t.closest('#bAvatar')){show('vAccount');return}
 if(t.id==='swap'){accMode=accMode==='login'?'reg':'login';renderAccount();window.scrollTo(0,0);return}
 if(t.closest('.chip-sel')&&talK!=='arts'){talK='arts';$$('#talChips .chip').forEach(c=>c.classList.toggle('on',c.classList.contains('chip-sel')));renderTalGrid();return}
 if(t.id==='logout'){GM.DB.signOut();sid=null;store.set('sid',null);avatar();renderAccount();toast(T('logged_out'));if(curView==='vChat')renderChat();return}
 if(t.id==='buyPass'){payOpen({kind:'pass',amt:PASS.price,label:T('pay_pass',{d:PASS.days}),sub:T('pay_pass_x')});return}
 if(t.id==='upgrade'){const u=me();u.role='filmmaker';u.paid=!FEES.signupPro;store.set('users',users);GM.DB.put('users',u);renderPublish();toast(T('upgraded'));if(!u.paid)payActivate();return}
 if(t.id==='activate'){payActivate();return}
 if((b=t.closest('[data-del]'))){GM.DB.del('ups',b.dataset.del);ups=ups.filter(v=>v.id!==b.dataset.del);renderPublish();renderHome();toast(T('pub_removed'));return}
 if((b=t.closest('[data-pubpay]'))){const v=ups.find(x=>x.id===b.dataset.pubpay);if(v)payPublish(v);return}
 if((b=t.closest('[data-sreqpay]'))){const r=sreq.find(x=>x.id===b.dataset.sreqpay);if(r)paySreq(r);return}
 if(t.closest('[data-pclose]')){closePlayer();return}
 if((b=t.closest('[data-age]'))){ageAnswer(b.dataset.age==='1');return}
 if((b=t.closest('[data-svc]'))){svcTab=b.dataset.svc;renderServices();return}
 if((b=t.closest('[data-sreq]'))){openSreq(b.dataset.sreq,b.dataset.pv||'');return}
 if((b=t.closest('[data-radio]'))){radioPlay(b.dataset.radio);return}
 if(t.closest('#rStop')){radioStop();return}
 if((b=t.closest('[data-room]'))){chatRoom=b.dataset.room;renderChat();return}
 if((b=t.closest('[data-dm]'))){chatRoom=dmId(b.dataset.dm);renderChat();return}
 if((b=t.closest('[data-cdel]'))){GM.DB.del('chat',b.dataset.cdel);chat=store.get('chat',[]);renderChat();return}

});
document.addEventListener('change',e=>{
 if(e.target.name==='a')$('#lPrice').classList.toggle('hide',e.target.value!=='paid');
 if(e.target.form&&e.target.form.id==='fAuth'&&['role','sub'].includes(e.target.name))regSync();
 if(e.target.name==='cat'&&e.target.form){const box=e.target.form.querySelector('.offers');const u=me();if(box)box.innerHTML=offerRows(e.target.value,e.target.form.id==='fOffers'&&u&&u.cat===e.target.value?u.offers||{}:{})}
 if(e.target.name==='pm'){pay.mode=e.target.value;pay.num=($('#fPay [name=n]')||{}).value;payStep1()}
 if(e.target.name==='prov'&&e.target.form&&e.target.form.city){const o=e.target.selectedOptions[0];if(o&&o.dataset.c)e.target.form.city.value=o.dataset.c}
 if(e.target.name&&e.target.name.startsWith('p_')&&e.target.value){const c=e.target.form[e.target.name.replace('p_','o_')];if(c)c.checked=true}
 if(e.target.id==='libSort'){libSort=e.target.value;renderLib()}
 if(e.target.id==='talArt'){talArt=e.target.value;talK='arts';renderTalents()}
});
document.addEventListener('input',e=>{if(e.target.id==='chatQ'){const v=e.target.value;renderChat();const q=$('#chatQ');q.focus();q.setSelectionRange(v.length,v.length)}if(e.target.id==='libQ')renderLib();if(e.target.id==='talQ')renderTalGrid()});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if($('#ageBox'))ageAnswer(false);else if($('#submenu'))closeSubmenu();else if($('#player'))closePlayer();else if($('#ovl'))close();else if($('#srch'))closeSearch();else if($('#drw'))closeDrawer();else{const f=$('.tcard.flip');if(f)flipCard(f,false)}}
 if(curView==='vHome'&&document.activeElement.closest&&document.activeElement.closest('#hero')&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){const h=$('#hero'),s=h.querySelector('.slide');h.scrollBy({left:(e.key==='ArrowRight'?1:-1)*(s.offsetWidth+14),behavior:'smooth'})}
});
$('#hero').addEventListener('scroll',()=>{const h=$('#hero'),s=h.querySelector('.slide');if(!s)return;const i=Math.round(h.scrollLeft/(s.offsetWidth+14));$$('#dots button').forEach((d,j)=>d.classList.toggle('on',i===j))},{passive:true});
setInterval(()=>{const h=$('#hero'),s=h.querySelector('.slide');if(!s||curView!=='vHome'||h.matches(':hover')||document.hidden)return;const n=h.querySelectorAll('.slide').length,i=Math.round(h.scrollLeft/(s.offsetWidth+14));h.scrollTo({left:((i+1)%n)*(s.offsetWidth+14),behavior:'smooth'})},6500);

/* ---------- 18. Effets : inclinaison 3D, projecteur sur le verre, aperçu au survol, apparitions ---------- */
let tiltEl=null,raf=0,hovT;
document.addEventListener('pointermove',e=>{
 if(!fine.matches||raf)return;
 raf=requestAnimationFrame(()=>{raf=0;
  const c=e.target.closest&&e.target.closest('.card,.slide');
  if(tiltEl&&tiltEl!==c){tiltEl.style.removeProperty('--rx');tiltEl.style.removeProperty('--ry');tiltEl=null}
  if(c&&c.classList.contains('card')){const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty('--ry',(x*14).toFixed(2)+'deg');c.style.setProperty('--rx',(-y*14).toFixed(2)+'deg');tiltEl=c}
  const g=e.target.closest&&e.target.closest('.glass');if(g){const r=g.getBoundingClientRect();g.style.setProperty('--mx',(e.clientX-r.left)+'px');g.style.setProperty('--my',(e.clientY-r.top)+'px')}
 })},{passive:true});
document.addEventListener('pointerover',e=>{
 if(!fine.matches||innerWidth<1100||curView!=='vHome')return;
 const c=e.target.closest&&e.target.closest('#vHome .home-main .card[data-open],#vHome .slide[data-open]');if(!c)return;
 clearTimeout(hovT);hovT=setTimeout(()=>{if(!pvSide||(pvSide.it&&pvSide.it.id===c.dataset.open))return;const r=$('#pvPanel').getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;pvSelect(c.dataset.open,'hover')},450);
});
document.addEventListener('pointerout',e=>{if(e.target.closest&&e.target.closest('.card,.slide'))clearTimeout(hovT)});
let io=null;
function rv(){const els=$$('.rv:not(.in)');if(!('IntersectionObserver' in window)){els.forEach(x=>x.classList.add('in'));return}
 io=io||new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.06,rootMargin:'0px 0px -20px 0px'});els.forEach(x=>io.observe(x))}

/* ---------- 19. Horloge, langue, démarrage ---------- */
function tick(){
 const d=new Date(),tz={timeZone:'Africa/Libreville'};
 let tm,dt;try{tm=d.toLocaleTimeString(LOC(),{...tz,hour:'2-digit',minute:'2-digit',second:'2-digit'});dt=d.toLocaleDateString(LOC(),{...tz,weekday:'short',day:'numeric',month:'short',year:'numeric'})}
 catch(e){tm=d.toLocaleTimeString(LOC());dt=d.toLocaleDateString(LOC())}
 $$('.clkTime').forEach(x=>x.textContent=tm);$$('.clkDate').forEach(x=>x.textContent=dt+' · '+T('time_zone'));
}
function applyI18n(){
 document.documentElement.lang=lang;
 $$('[data-i18n]').forEach(x=>x.textContent=T(x.dataset.i18n));
 $$('[data-i18n-ph]').forEach(x=>x.placeholder=T(x.dataset.i18nPh));
 $$('[data-i18n-aria]').forEach(x=>x.setAttribute('aria-label',T(x.dataset.i18nAria)));
 $$('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));
}
function setLang(l){
 if(l===lang)return;lang=l;store.set('lang',l);applyI18n();
 if(pvSide)pvSide.stop();renderHome();renderNews();renderPartners();
 if(curView!=='vHome')show(curView,false);
 if($('#drw'))openDrawer();tick();
}
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;$('#toastBox').append(t);setTimeout(()=>t.remove(),3200)}
function avatar(){const u=me();const b=$('#bAvatar');if(u&&u.photo)b.innerHTML=`<img src="${esc(u.photo)}" alt="">`;else b.textContent=u?pubName(u).trim()[0].toUpperCase():'?';adminBtn(u)}
/* Bouton « Admin » : affiché seulement si le serveur confirme que le compte connecté est administrateur */
let admChk=0;
function adminBtn(u){const el=$('#bAdmin');if(!el)return;el.classList.add('hide');if(!u||!GM.DB.on)return;const k=++admChk;GM.DB.isAdmin().then(ok=>{if(k===admChk&&ok&&me())el.classList.remove('hide')})}

$('#yr').textContent=new Date().getFullYear();
applyI18n();GM.DB.rights();reload();renderHome();renderNews();renderPartners();avatar();fromHash();tick();setInterval(tick,1000);chatBadge();
/* Mode Supabase : on recharge les données depuis la base, puis on réaffiche */
GM.DB.init().then(async on=>{if(!on)return;await Promise.all(['users','ups','chat','tx','sreq'].map(k=>GM.DB.pull(k)));await GM.DB.pullSettings();GM.DB.rights();reload();avatar();renderHome();if(curView!=='vHome')show(curView,false);chatBadge()});
}
