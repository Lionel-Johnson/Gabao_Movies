/* Gabao Movies — données de démonstration
   Développé par Lionel Concept
   Tous les titres, chaînes, talents, sorties et photos ci-dessous sont des EXEMPLES
   à remplacer par les vrais contenus (en production : fournis par l'API). */
'use strict';
window.GM = window.GM || {};
(() => {
const D0 = new Date();
/* Date relative à aujourd'hui : le calendrier reste toujours « vivant » en démonstration. */
const rel = (days, h = 20, m = 0) => new Date(D0.getFullYear(), D0.getMonth(), D0.getDate() + days, h, m).getTime();

GM.PASS = { price: 5000, days: 30 };

/* Chaînes et maisons de production (img : 'assets/mon-logo.png' pour un vrai logo) */
GM.CHANNELS = [
 {id:'gal',n:'Gallywood TV',c:'#000',img:'assets/gallywood-tv.jpg'},
 {id:'ogo',n:'Ogooué Films',c:'#00a65a'},
 {id:'man',n:'Mandji Prod',c:'#3a75c4'},
 {id:'oko',n:'Okoumé TV',c:'#b5651d'},
 {id:'nts',n:'Ntsame Studio',c:'#8e3b8a'},
 {id:'est',n:'Estuaire Pictures',c:'#d4a106'},
 {id:'moa',n:'Moabi Doc',c:'#2c7a6b'},
 {id:'gmz',n:'Gabao Music',c:'#e4002b'}];

/* Catalogue
   k : film | serie | doc | court | clip     price : 0 = gratuit
   v : vues cumulées · sl : ventes · r : note /10 · cast/dir/prod : identifiants de TALENTS
   trailer : URL d'une bande-annonce (MP4/HLS) lue dans l'aperçu 30 s ; sinon aperçu animé */
GM.CATALOG = [
 {id:'c1',t:"Les Gardiens de l'Ogooué",k:'film',g:'Drame',y:2026,d:'1 h 48',ch:'ogo',m:'foret',pal:['#0b3d24','#02160d','#fcd116'],price:1500,top:1,v:48210,sl:3120,r:9.1,cast:['t2','t1'],dir:'t3',prod:'t4',
  s:"Deux frères piroguiers découvrent qu'une société forestière veut détourner le fleuve. Un drame familial au cœur de la forêt gabonaise.",
  s_en:"Two canoe-builder brothers discover that a logging company plans to divert the river. A family drama in the heart of the Gabonese forest."},
 {id:'c2',t:'Libreville by Night',k:'serie',g:'Polar',y:2026,d:'8 épisodes',ch:'man',m:'ville',pal:['#1a2350','#05070f','#3a75c4'],price:2000,top:2,v:39870,sl:2650,r:8.6,cast:['t2','t7'],dir:'t3',prod:'t4',
  s:"Une inspectrice du quartier Louis enquête sur une série de cambriolages qui mène jusqu'aux bureaux du bord de mer.",
  s_en:"A detective from the Louis district investigates a string of burglaries that leads to the seafront offices."},
 {id:'c3',t:'Le Masque Punu',k:'film',g:'Thriller',y:2025,d:'1 h 36',ch:'nts',m:'masque',pal:['#3b1236','#0b0410','#f2efe6'],price:1500,top:3,v:35400,sl:2410,r:8.8,cast:['t1'],dir:'t3',prod:'t9',
  s:"Un masque ancien disparaît d'une collection privée de Franceville. Une conservatrice et un sculpteur remontent la piste.",
  s_en:"An ancient mask vanishes from a private collection in Franceville. A curator and a sculptor follow the trail."},
 {id:'c4',t:'Mayumba, la plage des tortues',k:'doc',g:'Nature',y:2025,d:'52 min',ch:'moa',m:'ocean',pal:['#0e5a6e','#04161c','#fcd116'],price:0,top:4,v:31250,sl:0,r:8.9,cast:[],dir:'t8',prod:'t8',
  s:"Une saison de ponte des tortues luth sur l'une des plus belles plages d'Afrique centrale.",
  s_en:"A nesting season of leatherback turtles on one of Central Africa's most beautiful beaches."},
 {id:'c5',t:'Nkembo Kids',k:'serie',g:'Comédie',y:2026,d:'12 épisodes',ch:'oko',m:'ville',pal:['#7a3c0c','#1a0c03','#fcd116'],price:0,top:5,v:44120,sl:0,r:8.4,cast:['t7'],dir:'t3',prod:'t4',
  s:"Quatre adolescents de Nkembo montent une radio pirate depuis le toit de leur immeuble.",
  s_en:"Four teenagers from Nkembo set up a pirate radio station on the roof of their building."},
 {id:'c6',t:'Lambaréné Blues',k:'film',g:'Musical',y:2024,d:'1 h 52',ch:'est',m:'ocean',pal:['#163a6b','#050b18','#e4002b'],price:1000,v:22800,sl:1980,r:8.2,cast:['t5','t2'],dir:'t3',prod:'t9',
  s:"Un guitariste revient dans sa ville natale pour sauver le vieux bar où il a appris à jouer.",
  s_en:"A guitarist returns to his hometown to save the old bar where he learned to play."},
 {id:'c7',t:'Port-Gentil 2050',k:'film',g:'Science-fiction',y:2026,d:'1 h 41',ch:'man',m:'ville',pal:['#0b4a52','#020a0c','#00e0a0'],price:2000,v:29900,sl:2870,r:8.7,cast:['t2','t1'],dir:'t3',prod:'t4',
  s:"La montée des eaux a transformé l'île Mandji. Une ingénieure tente de sauver la dernière digue.",
  s_en:"Rising seas have transformed Mandji Island. An engineer fights to save the last dike."},
 {id:'c8',t:'Mon Oncle de Oyem',k:'film',g:'Comédie',y:2025,d:'1 h 29',ch:'oko',m:'foret',pal:['#5a6b0b','#141802','#fcd116'],price:0,v:40500,sl:0,r:8.0,cast:['t7'],dir:'t3',prod:'t9',
  s:"Un oncle débarque à Libreville avec trois valises et aucune intention de repartir.",
  s_en:"An uncle lands in Libreville with three suitcases and no intention of leaving."},
 {id:'c9',t:'Les Sœurs Mbadinga',k:'serie',g:'Saga familiale',y:2026,d:'10 épisodes',ch:'nts',m:'masque',pal:['#6b0f2a','#14030a','#fcd116'],price:2500,v:27300,sl:2240,r:9.0,cast:['t1','t7'],dir:'t3',prod:'t9',
  s:"Trois sœurs héritent d'une entreprise de transport fluvial et d'un lourd secret.",
  s_en:"Three sisters inherit a river transport company — and a heavy secret."},
 {id:'c10',t:"Okoumé, l'arbre roi",k:'doc',g:'Société',y:2024,d:'48 min',ch:'moa',m:'foret',pal:['#24512c','#061209','#c8e66a'],price:0,v:15400,sl:0,r:7.9,cast:[],dir:'t8',prod:'t8',
  s:"Des pépinières aux scieries, la filière bois racontée par ceux qui la vivent.",
  s_en:"From nurseries to sawmills, the timber industry told by those who live it."},
 {id:'c11',t:"L'Héritier de Franceville",k:'court',g:'Drame',y:2025,d:'22 min',ch:'est',m:'masque',pal:['#4a2a0a','#120a02','#3a75c4'],price:500,v:9800,sl:870,r:8.1,cast:['t2'],dir:'t3',prod:'t9',
  s:"Un jeune mécanicien apprend qu'il est l'héritier d'un chef de village qu'il n'a jamais connu.",
  s_en:"A young mechanic learns he is the heir of a village chief he never knew."},
 {id:'c12',t:'Akanda vu du ciel',k:'doc',g:'Nature',y:2026,d:'40 min',ch:'ogo',m:'ocean',pal:['#0d6b5a','#03170f','#ffffff'],price:0,v:18700,sl:0,r:8.5,cast:[],dir:'t8',prod:'t8',
  s:"Mangroves, oiseaux migrateurs et pêcheurs du parc national d'Akanda filmés au drone.",
  s_en:"Mangroves, migratory birds and fishermen of Akanda National Park, filmed by drone."},
 {id:'c13',t:'Mapane Vibes',k:'clip',g:'Afro-pop',y:2026,d:'3 min 42',ch:'gmz',m:'clip',pal:['#5b0b3f','#12020c','#fcd116'],price:0,v:61200,sl:0,r:8.8,cast:['t5'],dir:'t10',prod:'t10',
  s:"Le clip tourné dans les ruelles de Nzeng-Ayong, entre danse, couleurs et lumières de néon.",
  s_en:"The video shot in the alleys of Nzeng-Ayong — dance, colour and neon lights."},
 {id:'c14',t:'Ogooué Flow',k:'clip',g:'Rap',y:2026,d:'4 min 05',ch:'gmz',m:'clip',pal:['#0a3a4a','#020c10','#00e0a0'],price:0,v:52800,sl:0,r:8.3,cast:['t6'],dir:'t10',prod:'t10',
  s:"Un rap au fil du fleuve, filmé de pirogue en pirogue au lever du soleil.",
  s_en:"A rap ride down the river, filmed from canoe to canoe at sunrise."},
 {id:'c15',t:'Akébé Lights',k:'clip',g:'Afro-house',y:2025,d:'3 min 58',ch:'gmz',m:'clip',pal:['#1a1a5a','#04040f','#3a75c4'],price:0,v:33900,sl:0,r:8.0,cast:['t5','t6'],dir:'t10',prod:'t10',
  s:"Une nuit de fête à Akébé, de la tombée du jour jusqu'au dernier taxi.",
  s_en:"A party night in Akébé, from dusk to the last taxi home."}];

/* Talents : acteurs, réalisateurs, producteurs, artistes
   role : actor | actress | director | producer | artist      img : 'assets/talents/nom.jpg' pour une vraie photo
   hair : forme de la silhouette d'exemple (short | afro | long | cap | wrap) */
GM.TALENTS = [
 {id:'t1',n:'Nadège Mboumba',role:'actress',city:'Libreville',since:2014,born:1991,fol:128400,hair:'long',pal:['#6b0f2a','#fcd116'],films:['c3','c9','c1','c7'],
  awards:['Meilleure actrice · Gabao Awards 2026','Prix du jury · Festival de Masuku 2024'],train:"Conservatoire national des arts, Libreville",
  bio:"Révélée au théâtre à l'Institut français de Libreville, Nadège Mboumba enchaîne les premiers rôles depuis « Le Masque Punu ». Connue pour son jeu tout en retenue, elle alterne cinéma d'auteur et séries populaires. Elle anime aussi des ateliers de jeu pour les jeunes comédiens de l'Estuaire.",
  bio_en:"Discovered on stage at the Institut français in Libreville, Nadège Mboumba has landed lead roles since \"Le Masque Punu\". Known for her restrained acting, she moves between auteur cinema and popular series. She also runs acting workshops for young performers in the Estuaire province."},
 {id:'t2',n:'Junior Ndong Obame',role:'actor',city:'Oyem',since:2016,born:1989,fol:97300,hair:'short',pal:['#0b3d24','#00e0a0'],films:['c1','c7','c6','c11','c2'],
  awards:['Meilleur acteur · Gabao Awards 2026'],train:"Ateliers de l'IGIS (Institut gabonais de l'image et du son)",
  bio:"Ancien mécanicien de Oyem, Junior Ndong Obame découvre le cinéma par un casting de rue. Son rôle de piroguier dans « Les Gardiens de l'Ogooué » lui vaut une reconnaissance nationale. Il est aujourd'hui l'un des visages les plus demandés du cinéma gabonais.",
  bio_en:"A former mechanic from Oyem, Junior Ndong Obame found cinema through a street casting call. His role as a canoe-builder in \"Les Gardiens de l'Ogooué\" earned him national recognition. He is now one of the most sought-after faces in Gabonese cinema."},
 {id:'t3',n:'Prisca Koumba',role:'director',city:'Franceville',since:2012,born:1985,fol:64500,hair:'wrap',pal:['#3b1236','#f2efe6'],films:['c1','c3','c9','c2','c7'],
  awards:['Meilleure réalisation · Gabao Awards 2026','Étalon de bronze (court-métrage) · 2019'],train:"École de cinéma de Dakar, puis résidence à Ouagadougou",
  bio:"Réalisatrice et scénariste, Prisca Koumba signe des récits ancrés dans les provinces du Gabon. Son style mêle suspense, traditions et regard social. Elle dirige un programme de mentorat pour les jeunes réalisatrices.",
  bio_en:"A director and screenwriter, Prisca Koumba tells stories rooted in Gabon's provinces. Her style blends suspense, tradition and social insight. She leads a mentoring programme for young women directors."},
 {id:'t4',n:'Serge-Alain Nzé',role:'producer',city:'Port-Gentil',since:2010,born:1980,fol:38200,hair:'cap',pal:['#1a2350','#3a75c4'],films:['c2','c7','c1','c5'],
  awards:['Producteur de l\'année · Gabao Awards 2025'],train:"Gestion de projets audiovisuels, Paris",
  bio:"Fondateur de Mandji Prod, Serge-Alain Nzé produit séries et longs-métrages pour la télévision et le streaming. Il défend un modèle de financement local associant annonceurs, chaînes et plateformes.",
  bio_en:"Founder of Mandji Prod, Serge-Alain Nzé produces series and features for TV and streaming. He champions a local financing model bringing together advertisers, channels and platforms."},
 {id:'t5',n:'Mélodie Oyane',role:'artist',city:'Libreville',since:2017,born:1996,fol:214800,hair:'afro',pal:['#5b0b3f','#fcd116'],films:['c13','c15','c6'],
  awards:['Meilleur clip · Gabao Awards 2026','Révélation afro-pop 2023'],train:"Chorale, puis studio Gabao Music",
  bio:"Chanteuse afro-pop, Mélodie Oyane a commencé dans les chorales de Libreville avant d'exploser avec « Mapane Vibes ». Elle signe aussi la bande originale de « Lambaréné Blues », où elle fait ses débuts d'actrice.",
  bio_en:"An afro-pop singer, Mélodie Oyane started in Libreville choirs before breaking through with \"Mapane Vibes\". She also wrote the soundtrack of \"Lambaréné Blues\", where she made her acting debut."},
 {id:'t6',n:'K-Rhyme Mintsa',role:'artist',city:'Lambaréné',since:2018,born:1998,fol:176500,hair:'cap',pal:['#0a3a4a','#00e0a0'],films:['c14','c15'],
  awards:['Prix du public (clip) · 2025'],train:"Autodidacte",
  bio:"Rappeur originaire de Lambaréné, K-Rhyme Mintsa raconte le fleuve, la jeunesse et les petits métiers. Ses clips tournés en pirogue cumulent des centaines de milliers de vues.",
  bio_en:"A rapper from Lambaréné, K-Rhyme Mintsa raps about the river, youth and everyday hustles. His canoe-shot videos have racked up hundreds of thousands of views."},
 {id:'t7',n:'Grâce Ekomie',role:'actress',city:'Libreville',since:2019,born:1999,fol:88900,hair:'afro',pal:['#7a3c0c','#fcd116'],films:['c5','c8','c9','c2'],
  awards:['Prix du public · Gabao Awards 2026'],train:"Troupe de théâtre universitaire (UOB)",
  bio:"Humoriste et comédienne, Grâce Ekomie s'est fait connaître par ses sketches en ligne. Elle porte la série « Nkembo Kids » et la comédie « Mon Oncle de Oyem ».",
  bio_en:"A comedian and actress, Grâce Ekomie rose to fame with her online sketches. She leads the series \"Nkembo Kids\" and the comedy \"Mon Oncle de Oyem\"."},
 {id:'t8',n:'Patrick Mouélé',role:'director',city:'Mayumba',since:2009,born:1978,fol:41200,hair:'short',pal:['#0e5a6e','#ffffff'],films:['c4','c10','c12'],
  awards:['Meilleur documentaire · Gabao Awards 2026'],train:"Biologiste, puis formation à l'image documentaire",
  bio:"Biologiste de formation, Patrick Mouélé filme la nature gabonaise depuis quinze ans. Ses documentaires sur les tortues luth et les mangroves sont utilisés dans les écoles.",
  bio_en:"A biologist by training, Patrick Mouélé has filmed Gabon's wildlife for fifteen years. His documentaries on leatherback turtles and mangroves are used in schools."},
 {id:'t9',n:'Estelle Bibalou',role:'producer',city:'Libreville',since:2013,born:1984,fol:29700,hair:'long',pal:['#4a2a0a','#d4a106'],films:['c6','c11','c3','c9','c8'],
  awards:['Productrice de l\'année · Gabao Awards 2026'],train:"Droit des médias et production",
  bio:"À la tête d'Estuaire Pictures, Estelle Bibalou accompagne les premiers films et les courts-métrages. Elle a fait de la coproduction africaine sa spécialité.",
  bio_en:"Head of Estuaire Pictures, Estelle Bibalou supports first features and short films. African co-production is her speciality."},
 {id:'t10',n:'Yannick Boussougou',role:'director',city:'Libreville',since:2015,born:1993,fol:52300,hair:'short',pal:['#1a1a5a','#3a75c4'],films:['c13','c14','c15'],
  awards:['Meilleure réalisation de clip · 2025'],train:"Infographie & audiovisuel",
  bio:"Réalisateur de clips et de publicités, Yannick Boussougou impose une esthétique néon et nocturne. Il travaille avec la plupart des artistes de Gabao Music.",
  bio_en:"A music-video and commercials director, Yannick Boussougou is known for his neon, night-time look. He works with most Gabao Music artists."}];

/* Calendrier des sorties (dates relatives à aujourd'hui en démonstration)
   k : film | serie | clip | doc | event        ref : titre du catalogue lié (facultatif) */
GM.RELEASES = [
 {id:'r0',at:rel(-2,18),k:'film',t:'Mon Oncle de Oyem · version restaurée',ch:'oko',ref:'c8',m:'foret',pal:['#5a6b0b','#141802','#fcd116']},
 {id:'r1',at:rel(1,19),k:'serie',t:'Nkembo Kids · saison 2, épisode 1',ch:'oko',ref:'c5',m:'ville',pal:['#7a3c0c','#1a0c03','#fcd116']},
 {id:'r2',at:rel(3,18),k:'clip',t:'Mapane Vibes (remix)',ch:'gmz',ref:'c13',m:'clip',pal:['#5b0b3f','#12020c','#fcd116']},
 {id:'r3',at:rel(6,19,30),k:'event',t:'Avant-première « Port-Gentil 2050 »',place:'Institut français, Libreville',ch:'man',ref:'c7',m:'ville',pal:['#0b4a52','#020a0c','#00e0a0']},
 {id:'r4',at:rel(9,20),k:'film',t:'Le Retour de Mbigou',ch:'est',m:'foret',pal:['#2a4a12','#081003','#fcd116'],g:'Drame',price:1500},
 {id:'r5',at:rel(11,18),k:'clip',t:'Ogooué Flow · live session',ch:'gmz',ref:'c14',m:'clip',pal:['#0a3a4a','#020c10','#00e0a0']},
 {id:'r6',at:rel(14,20),k:'doc',t:'Lopé, la savane cachée',ch:'moa',m:'foret',pal:['#4a5a12','#0e1203','#fcd116'],g:'Nature',price:0},
 {id:'r7',at:rel(18,20),k:'film',t:"Les Gardiens de l'Ogooué · version longue",ch:'ogo',ref:'c1',m:'foret',pal:['#0b3d24','#02160d','#fcd116']},
 {id:'r8',at:rel(22,19),k:'serie',t:'Libreville by Night · saison 2',ch:'man',ref:'c2',m:'ville',pal:['#1a2350','#05070f','#3a75c4']},
 {id:'r9',at:rel(27,19),k:'event',t:'Gabao Awards 2027 · cérémonie',place:'Libreville · diffusion en direct',ch:'gal',m:'masque',pal:['#3a2a05','#0a0702','#fcd116']},
 {id:'r10',at:rel(32,20),k:'film',t:'Bitam Express',ch:'man',m:'ville',pal:['#4a1a0a','#100503','#ff9a3a'],g:'Action',price:2000},
 {id:'r11',at:rel(39,18),k:'clip',t:'Nzébi Soul',ch:'gmz',m:'clip',pal:['#3a0b5b','#0a0212','#c08aff'],g:'Soul'},
 {id:'r12',at:rel(46,20),k:'film',t:'La Reine de Lastoursville',ch:'nts',m:'masque',pal:['#5a0b2a','#120208','#f2efe6'],g:'Historique',price:2000}];

/* Gabao Awards (palmarès d'exemple) : w = titre (c…) ou talent (t…) */
GM.AWARDS = {edition:'Gabao Awards 2026',list:[
 {cat:'best_film',w:'c1'},{cat:'best_series',w:'c9'},{cat:'best_doc',w:'c4'},{cat:'best_clip',w:'c13'},
 {cat:'best_actress',w:'t1'},{cat:'best_actor',w:'t2'},{cat:'best_director',w:'t3'},{cat:'audience',w:'c5'}]};

/* Paparazzi (photos d'exemple dessinées) */
GM.PAPARAZZI = [
 {id:'p1',at:rel(-1,22),who:['t1','t3'],m:'carpet',place:'Libreville',pal:['#3a0a1a','#fcd116'],
  t:"Nadège Mboumba et Prisca Koumba complices sur le tapis rouge",t_en:"Nadège Mboumba and Prisca Koumba share a moment on the red carpet"},
 {id:'p2',at:rel(-3,23),who:['t5'],m:'stage',place:'Akébé',pal:['#5b0b3f','#00e0a0'],
  t:"Mélodie Oyane surprend ses fans avec un concert improvisé",t_en:"Mélodie Oyane surprises fans with a pop-up concert"},
 {id:'p3',at:rel(-5,21),who:['t2'],m:'set',place:'Port-Gentil',pal:['#0b4a52','#fcd116'],
  t:"Junior Ndong Obame aperçu sur le tournage de nuit de « Bitam Express »",t_en:"Junior Ndong Obame spotted on the night shoot of \"Bitam Express\""},
 {id:'p4',at:rel(-6,20),who:['t6','t10'],m:'stage',place:'Lambaréné',pal:['#0a3a4a','#fcd116'],
  t:"K-Rhyme Mintsa et Yannick Boussougou préparent un nouveau clip",t_en:"K-Rhyme Mintsa and Yannick Boussougou prepare a new video"},
 {id:'p5',at:rel(-8,19),who:['t7'],m:'carpet',place:'Libreville',pal:['#7a3c0c','#3a75c4'],
  t:"Grâce Ekomie, élue « Prix du public », fête sa victoire",t_en:"Grâce Ekomie celebrates her Audience Award win"},
 {id:'p6',at:rel(-10,18),who:['t4','t9'],m:'set',place:'Franceville',pal:['#1a2350','#d4a106'],
  t:"Serge-Alain Nzé et Estelle Bibalou annoncent une coproduction",t_en:"Serge-Alain Nzé and Estelle Bibalou announce a co-production"}];

GM.NEWS = [
 {at:rel(-1),c:'platform',t:'Gabao Movies ouvre ses portes aux créateurs',t_en:'Gabao Movies opens its doors to creators',
  x:"Cinéastes et chaînes peuvent publier leurs films, séries, documentaires et clips, en accès gratuit ou payant par Mobile Money.",
  x_en:"Filmmakers and channels can publish films, series, documentaries and music videos, free or paid via Mobile Money.",m:'ville',pal:['#0b3d24','#02160d','#fcd116']},
 {at:rel(-7),c:'call',t:'Courts-métrages 2027 : dépôt des dossiers ouvert',t_en:'Short films 2027: submissions are open',
  x:"Les réalisateurs de moins de 35 ans peuvent proposer un court-métrage de fiction ou d'animation de 26 minutes maximum.",
  x_en:"Directors under 35 can submit a fiction or animated short of up to 26 minutes.",m:'masque',pal:['#3b1236','#0b0410','#f2efe6']},
 {at:rel(-15),c:'shoot',t:'« Lambaréné Blues » : la suite en préparation',t_en:'"Lambaréné Blues": a sequel is in the works',
  x:"L'équipe repère de nouveaux décors le long de l'Ogooué pour un tournage prévu à la saison sèche.",
  x_en:"The crew is scouting new locations along the Ogooué for a dry-season shoot.",m:'ocean',pal:['#163a6b','#050b18','#e4002b']},
 {at:rel(-23),c:'training',t:'Atelier montage et étalonnage pour jeunes vidéastes',t_en:'Editing and colour-grading workshop for young videographers',
  x:"Une semaine de pratique sur le montage, le son et l'export pour le streaming mobile.",
  x_en:"A hands-on week of editing, sound and export for mobile streaming.",m:'foret',pal:['#5a6b0b','#141802','#fcd116']}];

/* Talents des arts (role 'art', sub : catégorie de GM.ARTS) — exemples */
GM.TALENTS.push(
 {id:'t11',n:'Jean-Rémy Moussavou',role:'art',sub:'sculpture',city:'Mouila',since:2008,born:1979,fol:23400,hair:'short',pal:['#4a3a1a','#d4a106'],films:[],works:['Le Gardien du fleuve (bois d\'okoumé)','Masques de l\'Ngounié, série de 12 pièces'],
  awards:['Grand prix de sculpture · Biennale de Libreville 2025'],train:"École nationale d'art et de manufacture (ENAM)",
  bio:"Sculpteur sur bois et sur pierre de Mbigou, Jean-Rémy Moussavou revisite les masques et les figures de reliquaire avec des lignes contemporaines. Ses pièces sont exposées à Libreville, Dakar et Paris.",
  bio_en:"A wood and Mbigou-stone sculptor, Jean-Rémy Moussavou reinterprets masks and reliquary figures with contemporary lines. His work has been shown in Libreville, Dakar and Paris."},
 {id:'t12',n:'Aïcha Nguema',role:'art',sub:'peinture',city:'Libreville',since:2015,born:1992,fol:41800,hair:'wrap',pal:['#5a0b3a','#ff9a3a'],films:[],works:['Libreville, couleurs de pluie (acrylique)','Fresque du marché de Mont-Bouët'],
  awards:['Prix jeune talent · Salon des arts plastiques 2024'],train:'Beaux-arts, Abidjan',
  bio:"Peintre et muraliste, Aïcha Nguema couvre les murs de Libreville de fresques aux couleurs vives. Elle signe aussi les affiches de plusieurs films gabonais.",
  bio_en:"A painter and muralist, Aïcha Nguema covers Libreville's walls with bright frescoes. She also designs posters for several Gabonese films."},
 {id:'t13',n:'Studio Okoumé Déco',role:'art',sub:'decoration',city:'Port-Gentil',since:2017,born:1988,fol:15200,hair:'cap',pal:['#0b3d3a','#00e0c0'],films:[],works:['Décor du film « Port-Gentil 2050 »','Scénographie des Gabao Awards 2026'],
  awards:[],train:'Architecture intérieure',
  bio:"Atelier de décoration et de scénographie : plateaux de tournage, salons, mariages et cérémonies. Mobilier en bois local et lumières sur mesure.",
  bio_en:"A decoration and set-design studio: film sets, venues, weddings and ceremonies. Local-wood furniture and custom lighting."});

/* Arts : sous-catégories du menu déroulant (talents et inscription) */
GM.ARTS = [['sculpture','Sculpture','Sculpture'],['peinture','Peinture','Painting'],['decoration','Décoration','Decoration'],['dessin','Dessin & illustration','Drawing & illustration'],['photo','Photographie d\'art','Art photography'],['artisanat','Artisanat d\'art (masques, vannerie)','Crafts (masks, basketry)'],['ceramique','Céramique & poterie','Ceramics & pottery'],['numerique','Art numérique','Digital art']];

/* Types d'artistes (formulaire d'inscription) */
GM.ARTIST_TYPES = [['chanteur','Chanteur / chanteuse','Singer'],['auteur','Auteur','Songwriter (lyrics)'],['compositeur','Compositeur','Composer'],['auteur_compositeur','Auteur-compositeur','Singer-songwriter'],['graphiste','Graphiste','Graphic designer'],['arts_deco','Arts & déco','Arts & decoration'],['styliste','Styliste-modéliste','Fashion designer'],['coiffure','Coiffure & esthétique','Hair & beauty'],['realisateur','Réalisateur','Director'],['producteur','Producteur','Producer'],['manager','Manager','Manager']];

/* Provinces du Gabon et leurs chefs-lieux */
GM.PROVINCES = [['Estuaire','Libreville'],['Haut-Ogooué','Franceville'],['Moyen-Ogooué','Lambaréné'],['Ngounié','Mouila'],['Nyanga','Tchibanga'],['Ogooué-Ivindo','Makokou'],['Ogooué-Lolo','Koulamoutou'],['Ogooué-Maritime','Port-Gentil'],['Woleu-Ntem','Oyem']];

/* Services : catalogue des prestations (unité = ce que couvre le tarif) */
GM.SERVICES = {
 event:{icon:'🎤',items:[
  {id:'mc',n:'Maître de cérémonie',n_en:'Master of ceremonies',u:'prestation',u_en:'event'},
  {id:'dj',n:'DJ',n_en:'DJ',u:'soirée',u_en:'night'},
  {id:'sono',n:'Location de sonorisation',n_en:'Sound system rental',u:'jour',u_en:'day'},
  {id:'deco_int',n:'Location de décoration intérieure',n_en:'Indoor decoration rental',u:'événement',u_en:'event'},
  {id:'deco_ext',n:'Location de décoration extérieure',n_en:'Outdoor decoration rental',u:'événement',u_en:'event'},
  {id:'media',n:'Couverture médiatique (photo, vidéo, presse)',n_en:'Media coverage (photo, video, press)',u:'événement',u_en:'event'}]},
 choreo:{icon:'💃',items:[
  {id:'dance_wed',n:'Cours de danse de mariage (ouverture de bal)',n_en:'Wedding dance lessons (first dance)',u:'séance',u_en:'session'},
  {id:'dance_lesson',n:'Cours de danse (rock, jazz, salsa, kizomba…)',n_en:'Dance lessons (rock, jazz, salsa, kizomba…)',u:'séance',u_en:'session'},
  {id:'dancers',n:'Danseurs pour clip, album ou scène',n_en:'Dancers for a music video, album or stage',u:'danseur / jour',u_en:'dancer / day'},
  {id:'choreo_create',n:'Création de chorégraphie',n_en:'Choreography creation',u:'chorégraphie',u_en:'choreography'}]}};

/* Prestataires d'exemple. Les coordonnées ne sont JAMAIS affichées au public : Gabao Movies fait la mise en relation. */
GM.PROVIDERS = [
 {id:'pv1',n:'MC Prestige',cat:'event',city:'Libreville',r:4.8,pal:['#3a2a05','#fcd116'],offers:{mc:150000},x:"Animation de mariages, galas et lancements d'albums en français, anglais et fang."},
 {id:'pv2',n:'DJ Nzeng Mix',cat:'event',city:'Libreville',r:4.7,pal:['#1a1a5a','#3a75c4'],offers:{dj:120000,sono:80000},x:'Afro-house, ndombolo, zouk et classiques gabonais. Matériel complet.'},
 {id:'pv3',n:'Sono Pro Gabon',cat:'event',city:'Owendo',r:4.6,pal:['#0b3d24','#00a65a'],offers:{sono:65000},x:'Enceintes, consoles, micros HF et technicien sur place.'},
 {id:'pv4',n:'Okoumé Events Déco',cat:'event',city:'Port-Gentil',r:4.9,pal:['#0b3d3a','#00e0c0'],offers:{deco_int:250000,deco_ext:300000},x:'Salles, tentes, arches florales et éclairage d\'ambiance.'},
 {id:'pv5',n:'Ogooué Médias',cat:'event',city:'Lambaréné',r:4.5,pal:['#0a3a4a','#00e0a0'],offers:{media:180000},x:'Photographes, cadreurs, drone et communiqué de presse.'},
 {id:'pv6',n:'Maître Kizomba',cat:'choreo',city:'Libreville',r:4.9,pal:['#5b0b3f','#ff4fa3'],offers:{dance_wed:25000,dance_lesson:15000},x:'Ouverture de bal en 4 séances : rock, valse, kizomba ou jazz.'},
 {id:'pv7',n:'Ballet Akébé',cat:'choreo',city:'Libreville',r:4.8,pal:['#3b1236','#fcd116'],offers:{dancers:35000,choreo_create:200000},x:'Troupe de 12 danseurs pour clips, concerts et émissions TV.'}];

/* Radios d'exemple (stream : URL du flux en ligne, MP3/AAC en https) */
GM.RADIOS = [
 {id:'rd1',n:'Gabao FM',f:'98.2',city:'Libreville',g:'Musique gabonaise · actualité culturelle',pal:['#0b3d24','#fcd116'],stream:''},
 {id:'rd2',n:'Radio Ogooué Live',f:'101.5',city:'Lambaréné',g:'Rumba, afro-pop, débats',pal:['#0a3a4a','#00e0a0'],stream:''},
 {id:'rd3',n:'Mandji Vibes',f:'95.7',city:'Port-Gentil',g:'Afro-house, hip-hop, jeunesse',pal:['#1a2350','#3a75c4'],stream:''}];

/* Partenaires institutionnels.
   signed:false affiche « Partenariat en cours » ; passez à true quand la convention est signée. */
GM.PARTNERS = {
 main:{n:'Ministère de la Jeunesse, des Sports, du Rayonnement culturel et des Arts',short:'Ministère de la Culture et des Arts',signed:false,
  x:'Partenaire institutionnel principal : promotion du cinéma, de la musique et des arts gabonais.',x_en:'Main institutional partner: promoting Gabonese film, music and arts.'},
 cities:GM.PROVINCES.map(([p,c])=>({n:'Mairie de '+c,p,c,signed:false}))};
})();
