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

/* Chaînes et maisons de production — profils réels.
   logos : liste d'images essayées dans l'ordre (fichier local d'abord, puis adresse officielle) ; si aucune ne charge, les initiales s'affichent.
   Déposez le logo officiel de chaque chaîne dans assets/logos/<id>.png pour qu'il passe en premier. */
GM.CHANNELS = [
 {id:'gal',n:'Gallywood TV',c:'#000',img:'assets/gallywood-tv.jpg'},
 {id:'ggt',n:'Groupe Gabon Télévisions',real:1,c:'#0a2a4a',web:'https://gabontelevisions.ga/',
  logos:['assets/logos/ggt.png','https://gabontelevisions.ga/wp-content/uploads/2026/10/Logo-bleu-brillant-avec-ruban-rose-1.png'],
  x:"Groupe audiovisuel public gabonais, héritier de la Radiodiffusion-Télévision Gabonaise (RTG).",
  x_en:"Gabon's public audiovisual group, successor of the Radiodiffusion-Télévision Gabonaise (RTG)."},
 {id:'gpr',n:'Gabon Première',real:1,c:'#0b3d24',web:'https://gabontelevisions.ga/',logos:['assets/logos/gabon-premiere.png'],
  x:"Chaîne de télévision publique gabonaise.",x_en:"Gabonese public television channel."},
 {id:'gcu',n:'Gabon Culture',real:1,c:'#7a3c0c',web:'https://gabontelevisions.ga/',logos:['assets/logos/gabon-culture.png'],
  x:"Chaîne publique consacrée à la culture gabonaise.",x_en:"Public channel dedicated to Gabonese culture."},
 {id:'taf',n:'Télé Africa',real:1,c:'#b5651d',logos:['assets/logos/tele-africa.png'],
  x:"Chaîne de télévision privée gabonaise.",x_en:"Gabonese private television channel."},
 {id:'mpl',n:'Média+',real:1,c:'#3a75c4',logos:['assets/logos/media-plus.png'],
  x:"Chaîne de télévision gabonaise.",x_en:"Gabonese television channel."}];

/* Catalogue
   k : film | serie | doc | court | clip     price : 0 = gratuit
   v : vues cumulées · sl : ventes · r : note /10 · cast/dir/prod : identifiants de TALENTS
   trailer : URL d'une bande-annonce (MP4/HLS) lue dans l'aperçu 30 s ; sinon aperçu animé */
GM.CATALOG = [
 {id:'c1',t:"Les Gardiens de l'Ogooué",k:'film',g:'Drame',y:2026,d:'1 h 48',m:'foret',pal:['#0b3d24','#02160d','#fcd116'],price:1500,top:1,v:48210,sl:3120,r:9.1,cast:[],dir:'',prod:'',
  s:"Deux frères piroguiers découvrent qu'une société forestière veut détourner le fleuve. Un drame familial au cœur de la forêt gabonaise.",
  s_en:"Two canoe-builder brothers discover that a logging company plans to divert the river. A family drama in the heart of the Gabonese forest."},
 {id:'c2',t:'Libreville by Night',k:'serie',g:'Polar',y:2026,d:'8 épisodes',m:'ville',pal:['#1a2350','#05070f','#3a75c4'],price:2000,top:2,v:39870,sl:2650,r:8.6,cast:[],dir:'',prod:'',
  s:"Une inspectrice du quartier Louis enquête sur une série de cambriolages qui mène jusqu'aux bureaux du bord de mer.",
  s_en:"A detective from the Louis district investigates a string of burglaries that leads to the seafront offices."},
 {id:'c3',t:'Le Masque Punu',k:'film',g:'Thriller',y:2025,d:'1 h 36',m:'masque',pal:['#3b1236','#0b0410','#f2efe6'],price:1500,top:3,v:35400,sl:2410,r:8.8,cast:[],dir:'',prod:'',
  s:"Un masque ancien disparaît d'une collection privée de Franceville. Une conservatrice et un sculpteur remontent la piste.",
  s_en:"An ancient mask vanishes from a private collection in Franceville. A curator and a sculptor follow the trail."},
 {id:'c4',t:'Mayumba, la plage des tortues',k:'doc',g:'Nature',y:2025,d:'52 min',m:'ocean',pal:['#0e5a6e','#04161c','#fcd116'],price:0,top:4,v:31250,sl:0,r:8.9,cast:[],dir:'',prod:'',
  s:"Une saison de ponte des tortues luth sur l'une des plus belles plages d'Afrique centrale.",
  s_en:"A nesting season of leatherback turtles on one of Central Africa's most beautiful beaches."},
 {id:'c5',t:'Nkembo Kids',k:'serie',g:'Comédie',y:2026,d:'12 épisodes',m:'ville',pal:['#7a3c0c','#1a0c03','#fcd116'],price:0,top:5,v:44120,sl:0,r:8.4,cast:[],dir:'',prod:'',
  s:"Quatre adolescents de Nkembo montent une radio pirate depuis le toit de leur immeuble.",
  s_en:"Four teenagers from Nkembo set up a pirate radio station on the roof of their building."},
 {id:'c6',t:'Lambaréné Blues',k:'film',g:'Musical',y:2024,d:'1 h 52',m:'ocean',pal:['#163a6b','#050b18','#e4002b'],price:1000,v:22800,sl:1980,r:8.2,cast:[],dir:'',prod:'',
  s:"Un guitariste revient dans sa ville natale pour sauver le vieux bar où il a appris à jouer.",
  s_en:"A guitarist returns to his hometown to save the old bar where he learned to play."},
 {id:'c7',t:'Port-Gentil 2050',k:'film',g:'Science-fiction',y:2026,d:'1 h 41',m:'ville',pal:['#0b4a52','#020a0c','#00e0a0'],price:2000,v:29900,sl:2870,r:8.7,cast:[],dir:'',prod:'',
  s:"La montée des eaux a transformé l'île Mandji. Une ingénieure tente de sauver la dernière digue.",
  s_en:"Rising seas have transformed Mandji Island. An engineer fights to save the last dike."},
 {id:'c8',t:'Mon Oncle de Oyem',k:'film',g:'Comédie',y:2025,d:'1 h 29',m:'foret',pal:['#5a6b0b','#141802','#fcd116'],price:0,v:40500,sl:0,r:8.0,cast:[],dir:'',prod:'',
  s:"Un oncle débarque à Libreville avec trois valises et aucune intention de repartir.",
  s_en:"An uncle lands in Libreville with three suitcases and no intention of leaving."},
 {id:'c9',t:'Les Sœurs Mbadinga',k:'serie',g:'Saga familiale',y:2026,d:'10 épisodes',m:'masque',pal:['#6b0f2a','#14030a','#fcd116'],price:2500,v:27300,sl:2240,r:9.0,cast:[],dir:'',prod:'',
  s:"Trois sœurs héritent d'une entreprise de transport fluvial et d'un lourd secret.",
  s_en:"Three sisters inherit a river transport company — and a heavy secret."},
 {id:'c10',t:"Okoumé, l'arbre roi",k:'doc',g:'Société',y:2024,d:'48 min',m:'foret',pal:['#24512c','#061209','#c8e66a'],price:0,v:15400,sl:0,r:7.9,cast:[],dir:'',prod:'',
  s:"Des pépinières aux scieries, la filière bois racontée par ceux qui la vivent.",
  s_en:"From nurseries to sawmills, the timber industry told by those who live it."},
 {id:'c11',t:"L'Héritier de Franceville",k:'court',g:'Drame',y:2025,d:'22 min',m:'masque',pal:['#4a2a0a','#120a02','#3a75c4'],price:500,v:9800,sl:870,r:8.1,cast:[],dir:'',prod:'',
  s:"Un jeune mécanicien apprend qu'il est l'héritier d'un chef de village qu'il n'a jamais connu.",
  s_en:"A young mechanic learns he is the heir of a village chief he never knew."},
 {id:'c12',t:'Akanda vu du ciel',k:'doc',g:'Nature',y:2026,d:'40 min',m:'ocean',pal:['#0d6b5a','#03170f','#ffffff'],price:0,v:18700,sl:0,r:8.5,cast:[],dir:'',prod:'',
  s:"Mangroves, oiseaux migrateurs et pêcheurs du parc national d'Akanda filmés au drone.",
  s_en:"Mangroves, migratory birds and fishermen of Akanda National Park, filmed by drone."},
 {id:'c13',t:'Mapane Vibes',k:'clip',g:'Afro-pop',y:2026,d:'3 min 42',m:'clip',pal:['#5b0b3f','#12020c','#fcd116'],price:0,v:61200,sl:0,r:8.8,cast:[],dir:'',prod:'',
  s:"Le clip tourné dans les ruelles de Nzeng-Ayong, entre danse, couleurs et lumières de néon.",
  s_en:"The video shot in the alleys of Nzeng-Ayong — dance, colour and neon lights."},
 {id:'c14',t:'Ogooué Flow',k:'clip',g:'Rap',y:2026,d:'4 min 05',m:'clip',pal:['#0a3a4a','#020c10','#00e0a0'],price:0,v:52800,sl:0,r:8.3,cast:[],dir:'',prod:'',
  s:"Un rap au fil du fleuve, filmé de pirogue en pirogue au lever du soleil.",
  s_en:"A rap ride down the river, filmed from canoe to canoe at sunrise."},
 {id:'c15',t:'Akébé Lights',k:'clip',g:'Afro-house',y:2025,d:'3 min 58',m:'clip',pal:['#1a1a5a','#04040f','#3a75c4'],price:0,v:33900,sl:0,r:8.0,cast:[],dir:'',prod:'',
  s:"Une nuit de fête à Akébé, de la tombée du jour jusqu'au dernier taxi.",
  s_en:"A party night in Akébé, from dusk to the last taxi home."}];

/* Talents : acteurs, réalisateurs, producteurs, artistes
   role : actor | actress | director | producer | artist      img : 'assets/talents/nom.jpg' pour une vraie photo
   hair : forme de la silhouette d'exemple (short | afro | long | cap | wrap) */
GM.TALENTS = [
 {id:'ti',n:'Imunga Ivanga',real:1,role:'director',city:'Libreville',born:1967,films:[],
  train:"Maîtrise de lettres (Université de Libreville) ; FEMIS, Paris — diplôme de scénario en 1996",
  works:[],awards:[],src:['https://en.wikipedia.org/wiki/Imunga_Ivanga'],
  bio:"Cinéaste, scénariste, producteur et critique de cinéma gabonais, né à Libreville en 1967. Après des études de lettres à l'Université de Libreville, il se forme au scénario à la FEMIS (Paris). Il écrit pour le court métrage, le clip et le documentaire.",
  bio_en:"Gabonese filmmaker, screenwriter, producer and film critic, born in Libreville in 1967. After studying literature at the University of Libreville he trained in screenwriting at FEMIS in Paris, and writes for shorts, music videos and documentaries."},
 {id:'tb',n:'Samantha Biffot',real:1,role:'producer',city:'Gabon',born:1985,films:[],train:'',
  works:["L'Œil de la cité (série TV, 2013)","The African Who Wanted to Fly (documentaire, 2016)","Parents mode d'emploi Afrique (série TV, 2016–2020, coécriture et production)","Taxi Sagat (série TV, 2017)","Kongossa Telecom (série TV, 2018)","Sakho & Mangane (série TV, 2019, cocréation)"],
  awards:["Meilleure série africaine pour « L'Œil de la cité » · FESPACO 2013","Prix spécial du jury pour « The African Who Wanted to Fly » · Escales Documentaires de Libreville 2016","Meilleur film documentaire · Festival international du film et de l'audiovisuel du Burundi 2017"],
  src:['https://en.wikipedia.org/wiki/Samantha_Biffot'],
  bio:"Scénariste, productrice et réalisatrice franco-gabonaise, née à Paris en 1985. Elle est connue pour ses séries télévisées panafricaines et pour le documentaire « The African Who Wanted to Fly ».",
  bio_en:"Franco-Gabonese screenwriter, producer and director, born in Paris in 1985. Known for her pan-African TV series and for the documentary \"The African Who Wanted to Fly\"."},
 {id:'tm',n:'Philippe Mory',real:1,role:'director',city:'Libreville',born:1935,films:[],train:'',
  works:["Afrique-sur-Seine (court métrage, années 1950) — rôle","On ne meurt pas le dimanche (1960) — rôle principal","La Cage (1963) — coscénariste et acteur","Les tam-tams se sont tus (1972) — réalisation","Djogo (2002) · Le Silence de la forêt (2003) — acteur"],
  awards:[],src:['https://en.wikipedia.org/wiki/Philippe_Mory'],
  bio:"Acteur et réalisateur gabonais, pionnier du cinéma gabonais, né en 1935. Il a joué dans des films des années 1950 aux années 2000 et réalisé « Les tam-tams se sont tus » (1972). Il est décédé à Libreville le 7 juin 2016.",
  bio_en:"Gabonese actor and director, a pioneer of Gabonese cinema, born in 1935. He acted from the 1950s to the 2000s and directed \"Les tam-tams se sont tus\" (1972). He died in Libreville on 7 June 2016."},
 {id:'td',n:'Pierre-Marie Dong',real:1,role:'director',city:'Libreville',born:1945,films:[],train:'',
  works:["Sur le sentier du requiem","Identité","Obali (coréalisé avec Charles Mensah)"],
  awards:["Deuxième prix pour « Sur le sentier du requiem » · FESPACO 1972","Prix du film africain le plus authentique pour « Identité » · FESPACO 1973"],
  src:['https://en.wikipedia.org/wiki/Pierre-Marie_Dong'],
  bio:"Réalisateur gabonais né à Libreville en 1945, l'une des figures fondatrices du cinéma gabonais, récompensé au FESPACO dès 1972.",
  bio_en:"Gabonese director born in Libreville in 1945, a founding figure of Gabonese cinema, awarded at FESPACO as early as 1972."},
 {id:'tk',n:'Henri-Joseph Koumba Bididi',real:1,role:'director',city:'Gabon',born:1957,films:[],train:'',
  works:["Le Singe fou (court métrage)","Les Couilles de l'éléphant (premier long métrage)","Djogo (2002)","Jour de la grande nuit (2007)","Le Collier du Makoko (2011)"],
  awards:[],src:['https://en.wikipedia.org/wiki/Henri-Joseph_Koumba_Bididi'],
  bio:"Réalisateur, scénariste et producteur gabonais, né le 15 juillet 1957 à Omboué. Il est l'auteur de « Djogo » (2002) et du « Collier du Makoko » (2011).",
  bio_en:"Gabonese director, screenwriter and producer, born on 15 July 1957 in Omboué. He made \"Djogo\" (2002) and \"Le Collier du Makoko\" (2011)."},
 {id:'tp',n:'Pierre Akendengué',real:1,role:'artist',city:'Gabon',born:1943,films:[],train:'',
  works:["Nandipo (1974, premier album)","Africa Obota (1976)","Piroguier (1986)","Lambarene (1993)","Gorée (2005)","La couleur de l'Afrique (2018)"],
  awards:["Prix d'excellence · Africa Music, Libreville 1997"],src:['https://en.wikipedia.org/wiki/Pierre_Akendengu%C3%A9'],
  bio:"Auteur-compositeur-interprète gabonais né le 25 avril 1943 sur l'île d'Awuta, près de Port-Gentil. Son premier album, « Nandipo », date de 1974 ; il a publié plus de vingt albums.",
  bio_en:"Gabonese singer-songwriter born on 25 April 1943 on Awuta island near Port-Gentil. His first album, \"Nandipo\", came out in 1974; he has released more than twenty albums."}];

GM.RELEASES = [
 {id:'r0',at:rel(-2,18),k:'film',t:'Mon Oncle de Oyem · version restaurée',ref:'c8',m:'foret',pal:['#5a6b0b','#141802','#fcd116']},
 {id:'r1',at:rel(1,19),k:'serie',t:'Nkembo Kids · saison 2, épisode 1',ref:'c5',m:'ville',pal:['#7a3c0c','#1a0c03','#fcd116']},
 {id:'r2',at:rel(3,18),k:'clip',t:'Mapane Vibes (remix)',ref:'c13',m:'clip',pal:['#5b0b3f','#12020c','#fcd116']},
 {id:'r3',at:rel(6,19,30),k:'event',t:'Avant-première « Port-Gentil 2050 »',place:'Institut français, Libreville',ref:'c7',m:'ville',pal:['#0b4a52','#020a0c','#00e0a0']},
 {id:'r4',at:rel(9,20),k:'film',t:'Le Retour de Mbigou',m:'foret',pal:['#2a4a12','#081003','#fcd116'],g:'Drame',price:1500},
 {id:'r5',at:rel(11,18),k:'clip',t:'Ogooué Flow · live session',ref:'c14',m:'clip',pal:['#0a3a4a','#020c10','#00e0a0']},
 {id:'r6',at:rel(14,20),k:'doc',t:'Lopé, la savane cachée',m:'foret',pal:['#4a5a12','#0e1203','#fcd116'],g:'Nature',price:0},
 {id:'r7',at:rel(18,20),k:'film',t:"Les Gardiens de l'Ogooué · version longue",ref:'c1',m:'foret',pal:['#0b3d24','#02160d','#fcd116']},
 {id:'r8',at:rel(22,19),k:'serie',t:'Libreville by Night · saison 2',ref:'c2',m:'ville',pal:['#1a2350','#05070f','#3a75c4']},
 {id:'r9',at:rel(27,19),k:'event',t:'Gabao Awards 2027 · cérémonie',place:'Libreville · diffusion en direct',ch:'gal',m:'masque',pal:['#3a2a05','#0a0702','#fcd116']},
 {id:'r10',at:rel(32,20),k:'film',t:'Bitam Express',m:'ville',pal:['#4a1a0a','#100503','#ff9a3a'],g:'Action',price:2000},
 {id:'r11',at:rel(39,18),k:'clip',t:'Nzébi Soul',m:'clip',pal:['#3a0b5b','#0a0212','#c08aff'],g:'Soul'},
 {id:'r12',at:rel(46,20),k:'film',t:'La Reine de Lastoursville',m:'masque',pal:['#5a0b2a','#120208','#f2efe6'],g:'Historique',price:2000}];

/* Gabao Awards (palmarès d'exemple) : w = titre (c…) ou talent (t…) */
GM.AWARDS = {edition:'Gabao Awards',list:[]};

/* Paparazzi : aucune photo d'exemple (pas de faux contenus sur de vraies personnes) */
GM.PAPARAZZI = [];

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
/* Radios gabonaises. Fréquences : Libreville. q / m / cc : recherche du flux dans l'annuaire ouvert Radio Browser (nom, motif, pays) quand aucune adresse n'est fixée dans js/config.js › radioStreams. */
GM.RADIOS = [
 {id:'rd1',n:'Africa N°1',real:1,city:'Libreville',g:'Radio panafricaine francophone',pal:['#0b3d24','#fcd116'],stream:'',q:'Africa N°1',m:'africa\\s*(n|no)\\W*1'},
 {id:'rd2',n:'Radio Gabon',real:1,city:'Libreville',g:'Radio nationale (service public) · RTG Chaîne 1',pal:['#0a3a4a','#00e0a0'],stream:'',q:'Radio Gabon',cc:'GA'},
 {id:'rd3',n:'Hit Radio Gabon',real:1,f:'98.5',city:'Libreville',g:'Hits · pop',pal:['#1a2350','#3a75c4'],stream:'',q:'Hit Radio Gabon',cc:'GA'},
 {id:'rd4',n:'Urban FM',real:1,f:'104.5',city:'Libreville',web:'https://urbanfm.fm/',g:'Radio privée · lancée en 2010',pal:['#5b0b3f','#fcd116'],stream:'',q:'Urban FM',cc:'GA'},
 {id:'rd5',n:'Top FM',real:1,f:'105.5',city:'Libreville',g:'Radio privée · lancée en 2001',pal:['#4a2a0a','#ff9a3a'],stream:'',q:'Top FM',cc:'GA'},
 {id:'rd6',n:'Nostalgie Gabon',real:1,f:'93.0',city:'Libreville',g:'Radio musicale',pal:['#3b1236','#f2efe6'],stream:'',q:'Nostalgie Gabon',cc:'GA'},
 {id:'rd7',n:'Radio Bonne Nouvelle (RBN)',real:1,f:'95.5',city:'Libreville',g:'Radio religieuse et communautaire',pal:['#0e5a6e','#fcd116'],stream:'',q:'Bonne Nouvelle',m:'bonne\\s*nouvelle|rbn',cc:'GA'},
 {id:'rd8',n:'Radio Émergence',real:1,f:'91.6',city:'Libreville',g:'Radio scolaire (ministère de l\'Éducation nationale)',pal:['#24512c','#fcd116'],stream:'',q:'Emergence',m:'[ée]mergence',cc:'GA'},
 {id:'rd9',n:'Eben Radio',real:1,g:'Webradio · lancée en 2013',pal:['#5a0b2a','#ff9a3a'],stream:'',q:'Eben Radio',m:'eben',cc:'GA'}];

/* Partenaires institutionnels.
   signed:false affiche « Partenariat en cours » ; passez à true quand la convention est signée. */
GM.PARTNERS = {
 main:{n:'Ministère de la Jeunesse, des Sports, du Rayonnement culturel et des Arts',short:'Ministère de la Culture et des Arts',signed:false,
  x:'Partenaire institutionnel principal : promotion du cinéma, de la musique et des arts gabonais.',x_en:'Main institutional partner: promoting Gabonese film, music and arts.'},
 media:['ggt','gpr','gcu','taf','mpl'].map(id=>({id,signed:false})),
 cities:GM.PROVINCES.map(([p,c])=>({n:'Mairie de '+c,p,c,signed:false}))};
/* Palettes par défaut des profils réels (sans portrait : monogramme) */
const PL=[['#0b3d24','#fcd116'],['#1a2350','#3a75c4'],['#5b0b3f','#ff9a3a'],['#0a3a4a','#00e0a0'],['#4a2a0a','#fcd116'],['#3b1236','#f2efe6']];
GM.TALENTS.forEach((t,i)=>{t.pal=t.pal||PL[i%PL.length]});
})();
