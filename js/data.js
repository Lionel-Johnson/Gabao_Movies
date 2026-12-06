/* Gabao Movies — données
   Développé par Lionel Concept
   Chaînes, œuvres, talents et actualités : informations réelles tirées de sources publiques (liens indiqués).
   Restent des EXEMPLES à remplacer : services/prestataires, radios et partenaires institutionnels. */
'use strict';
window.GM = window.GM || {};
(() => {
const D0 = new Date();
/* Date relative à aujourd'hui : le calendrier reste toujours « vivant » en démonstration. */
const rel = (days, h = 20, m = 0) => new Date(D0.getFullYear(), D0.getMonth(), D0.getDate() + days, h, m).getTime();

GM.PASS = { price: 5000, days: 30 };

/* Chaînes gabonaises RÉELLES (remplacent les chaînes d'exemple).
   cat : cinema | music | media | art     yt / ig : liens officiels (laisser vide si le compte n'existe pas)
   x / x_en : courte présentation       img : 'assets/mon-logo.png' pour un logo local
   Les adresses YouTube ci-dessous ont été relevées dans un classement public des chaînes YouTube basées au Gabon
   (vidIQ, novembre 2026) et sur Gabonreview pour Matamba Kombila. AUCUN lien Instagram n'a pu être vérifié :
   ajoutez-les au fur et à mesure dans le champ « ig » (ex. ig:'https://www.instagram.com/nom_du_compte/'). */
GM.CHANNELS = [
 {id:'gal',n:'Gallywood TV',c:'#000',img:'assets/gallywood-tv.jpg'},
 {id:'mkb',n:'Matamba Kombila',cat:'cinema',c:'#8e3b8a',yt:'https://www.youtube.com/@MatambaKombila',ig:'',
  x:"Réalisatrice et productrice gabonaise. Sa mini-série « Sens Dessus Dessous » (9 épisodes sur la vie de jeunes sourds-muets) est disponible gratuitement sur sa chaîne.",
  x_en:"Gabonese director and producer. Her mini-series \"Sens Dessus Dessous\" (9 episodes about young deaf people) is available for free on her channel."},
 {id:'ggt',n:'Gabon Télévisions',cat:'media',c:'#00a65a',yt:'https://www.youtube.com/channel/UCA-hID36ZqJxGKFOhF90Gaw',ig:'',
  x:"Chaîne YouTube du Groupe Gabon Télévisions, groupe audiovisuel public et portail d'information du Gabon.",
  x_en:"YouTube channel of Groupe Gabon Télévisions, Gabon's public audiovisual group and news portal."},
 {id:'gnw',n:'Gabonews',cat:'media',c:'#3a75c4',yt:'https://www.youtube.com/@gabonewslive',ig:'',
  x:"L'actualité du Gabon en vidéo : la chaîne gabonaise la plus vue sur YouTube.",
  x_en:"Gabonese news in video: the most-viewed YouTube channel based in Gabon."},
 {id:'gac',n:'Gabonactu',cat:'media',c:'#d4a106',yt:'https://www.youtube.com/@gabonactu3556',ig:'',
  x:"Chaîne d'actualité gabonaise.",
  x_en:"Gabonese news channel."},
 {id:'rgb',n:'Radio Gabon',cat:'media',c:'#b5651d',yt:'https://www.youtube.com/@grouperadiogabon241',ig:'',
  x:"Chaîne YouTube du Groupe Radio Gabon : émissions et extraits radio.",
  x_en:"YouTube channel of Groupe Radio Gabon: radio shows and highlights."},
 {id:'ltc',n:'Latchow',cat:'music',c:'#e4002b',yt:'https://www.youtube.com/@latchowofficiel',ig:'',
  x:"Artiste hip-hop et afrobeat gabonais, auteur-compositeur et producteur. Clips officiels.",
  x_en:"Gabonese hip-hop and afrobeat artist, songwriter and producer. Official music videos."}];

/* ===== CATALOGUE : œuvres gabonaises RÉELLES (fiches d'information) =====
   info:true  → fiche d'information (le film n'est PAS hébergé sur Gabao Movies : pas de lecture, pas de vues ni de notes inventées)
   src        → article ou page source des informations ;  link → lien pour regarder l'œuvre, uniquement quand il est public
   Les affiches sont des visuels dessinés (m = ambiance, pal = couleurs) en attendant les vraies affiches.
   Seules les informations présentes dans les sources sont indiquées : complétez les fiches au fur et à mesure. */
const GM_GMT = 'https://gabonmediatime.com/';
const GM_WIKI = 'https://en.wikipedia.org/wiki/Cinema_of_Gabon';
GM.CATALOG = [
 {id:'c1',info:1,hero:1,t:'Mère de cœur',k:'film',m:'masque',pal:['#3b1236','#0b0410','#f2efe6'],
  s:"Film gabonais sacré « Kamite de Bronze » au festival RECICO 2026, à Cotonou (Bénin).",
  s_en:"Gabonese film awarded the \"Bronze Kamite\" at the RECICO 2026 festival in Cotonou (Benin).",
  src:GM_GMT+'recico-2026-le-film-gabonais-mere-de-coeur-sacre-kamite-de-bronze-au-benin-2/'},
 {id:'c2',info:1,hero:1,t:'Mindoube',k:'film',y:2026,ch:'mkb',dir:'t1',m:'ville',pal:['#24512c','#061209','#c8e66a'],
  s:"Film de Matamba Kombila qui interpelle sur les conséquences environnementales d'une décharge.",
  s_en:"A film by Matamba Kombila about the environmental consequences of a landfill.",
  src:GM_GMT+'mindoube-quand-nos-dechets-racontent-qui-nous-sommes-par-matamba-kombila/'},
 {id:'c3',info:1,hero:1,t:'Afrotopia',k:'film',y:2025,dir:'t9',m:'ville',pal:['#1a2350','#05070f','#3a75c4'],
  s:"Premier long-métrage de David Mboussou, présenté en avant-première à l'Institut français du Gabon les 27 et 29 novembre 2025, puis retenu au New York African Film Festival (avril 2026).",
  s_en:"David Mboussou's first feature, previewed at the Institut français du Gabon on 27 and 29 November 2025, then selected for the New York African Film Festival (April 2026).",
  src:GM_GMT+'afrotopia-le-film-gabonais-qui-veut-reveiller-les-consciences-en-avant-premiere/'},
 {id:'c4',info:1,hero:1,t:'Bouéma',k:'film',y:2025,m:'foret',pal:['#2a4a12','#081003','#fcd116'],
  s:"Film gabonais présenté en double avant-première avec « Akomga » le samedi 20 décembre 2025.",
  s_en:"Gabonese film previewed alongside \"Akomga\" on Saturday 20 December 2025.",
  src:GM_GMT+'gabon-bouema-et-akomga-la-double-avant-premiere-prevue-ce-20-decembre/'},
 {id:'c5',info:1,t:'Akomga',k:'film',y:2025,m:'foret',pal:['#4a2a0a','#120a02','#fcd116'],
  s:"Film gabonais présenté en double avant-première avec « Bouéma » le samedi 20 décembre 2025.",
  s_en:"Gabonese film previewed alongside \"Bouéma\" on Saturday 20 December 2025.",
  src:GM_GMT+'gabon-bouema-et-akomga-la-double-avant-premiere-prevue-ce-20-decembre/'},
 {id:'c6',info:1,hero:1,t:'Le chic, le choc, l’échec',k:'serie',y:2023,m:'ville',pal:['#6b0f2a','#14030a','#fcd116'],
  s:"Série gabonaise diffusée sur Gabon 1ère depuis le 1er janvier 2023. Sa saison 1 est diffusée à l'international par TV5Monde (convention signée le 13 septembre 2025 à Libreville), qui a aussi fait un préachat de la saison 2.",
  s_en:"Gabonese series broadcast on Gabon 1ère since 1 January 2023. Season 1 is shown internationally by TV5Monde (agreement signed on 13 September 2025 in Libreville), which also pre-bought season 2.",
  src:'https://www.gabonreview.com/le-chic-le-choc-lechec-sur-tv5monde-le-cinema-gabonais-entre-dans-la-cour-des-grands/'},
 {id:'c7',info:1,t:'Koto et Kengue : les descendants',k:'film',y:2023,dir:'t10',m:'foret',pal:['#5a6b0b','#141802','#fcd116'],
  s:"Film de Vincent Mbindzou sorti en 2023, en streaming sur TV5MONDE Afrique depuis avril 2024.",
  s_en:"A film by Vincent Mbindzou released in 2023, streaming on TV5MONDE Afrique since April 2024.",
  src:GM_GMT+'koto-et-kengue-les-descendants-desormais-en-streaming-sur-tv5monde-afrique/'},
 {id:'c8',info:1,t:'Sens Dessus Dessous',k:'serie',y:2019,d:'9 épisodes',ch:'mkb',dir:'t1',m:'ville',pal:['#3b1236','#0b0410','#f2efe6'],
  link:'https://www.youtube.com/@MatambaKombila',
  s:"Mini-série de Matamba Kombila sur les défis, les rêves et les combats de jeunes sourds-muets gabonais. Diffusée en 2019 à la télévision nationale, elle est disponible gratuitement sur YouTube depuis mai 2025.",
  s_en:"A mini-series by Matamba Kombila about the challenges, dreams and struggles of young deaf Gabonese people. Broadcast on national TV in 2019, it has been free on YouTube since May 2025.",
  src:'https://www.gabonreview.com/jeunes-sourds-reves-brises-et-espoirs-tetus-la-serie-sens-dessus-dessous-arrive-sur-youtube-ok/'},
 {id:'c9',info:1,t:'Sur les traces du dos argenté',k:'doc',y:2023,ch:'mkb',dir:'t1',m:'foret',pal:['#24512c','#061209','#c8e66a'],
  s:"Documentaire animalier de Matamba Kombila, diffusé sur Animaux TV (janvier 2023).",
  s_en:"A wildlife documentary by Matamba Kombila, shown on Animaux TV (January 2023).",
  src:GM_GMT+'sur-les-traces-dos-argente-documentaire-matamba-kombila-diffusion-sur-animaux/'},
 {id:'c10',info:1,t:'Ovi',k:'film',y:2024,dir:'t11',m:'ocean',pal:['#163a6b','#050b18','#e4002b'],
  s:"Film gabonais de Marlène Alène sur l'histoire d'une adolescente, présenté en avant-première le 18 septembre 2024.",
  s_en:"A Gabonese film by Marlène Alène about a teenage girl's story, previewed on 18 September 2024.",
  src:GM_GMT+'gabon-ovi-de-marlene-alene-en-avant-premiere-ce-18-septembre/'},
 {id:'c11',info:1,t:'Pour le meilleur et pas le pire',k:'film',y:2023,dir:'t12',m:'masque',pal:['#6b0f2a','#14030a','#fcd116'],
  s:"Film du journaliste et réalisateur Judicaël Nzamba Nzamba, en lice au Fespaco (Burkina Faso) pour défendre les couleurs du Gabon.",
  s_en:"A film by journalist and director Judicaël Nzamba Nzamba, selected at Fespaco (Burkina Faso) to represent Gabon.",
  src:GM_GMT+'pour-meilleur-pas-pire-film-judicael-nzamba-nomine-fespaco/'},
 {id:'c12',info:1,t:'Le mal ne vient pas de loin',k:'film',y:2023,dir:'t13',m:'ville',pal:['#1a1a5a','#04040f','#3a75c4'],
  s:"Nouvelle réalisation de Melchy Obiang, présentée en avant-première le mercredi 9 août 2023.",
  s_en:"A new film by Melchy Obiang, previewed on Wednesday 9 August 2023.",
  src:GM_GMT+'gabon-le-mal-ne-vient-pas-de-loin-une-avant-premiere-prometteuse/'},
 {id:'c13',info:1,t:'Les Transmetteurs',k:'film',y:2023,m:'foret',pal:['#0b3d24','#02160d','#fcd116'],
  s:"Film produit par l'Institut gabonais de l'image et du son (IGIS), présenté en avant-première à la pergola d'Angondjé en août 2023 avec « Kidnappeur bien aimé ».",
  s_en:"Film produced by the Institut gabonais de l'image et du son (IGIS), previewed at the Angondjé pergola in August 2023 together with \"Kidnappeur bien aimé\".",
  src:GM_GMT+'gabon-les-transmetteurs-et-kidnappeur-bien-aime-presentes-au-public/'},
 {id:'c14',info:1,t:'Kidnappeur bien aimé',k:'film',y:2023,m:'ville',pal:['#4a1a0a','#100503','#ff9a3a'],
  s:"Film produit par l'Institut gabonais de l'image et du son (IGIS), présenté en avant-première à la pergola d'Angondjé en août 2023 avec « Les Transmetteurs ».",
  s_en:"Film produced by the Institut gabonais de l'image et du son (IGIS), previewed at the Angondjé pergola in August 2023 together with \"Les Transmetteurs\".",
  src:GM_GMT+'gabon-les-transmetteurs-et-kidnappeur-bien-aime-presentes-au-public/'},
 {id:'c15',info:1,t:"O’balango",k:'serie',y:2024,dir:'t14',m:'ville',pal:['#0b4a52','#020a0c','#00e0a0'],
  s:"Série de Jérémie Tchoua inspirée de faits de société, coproduite par l'IGIS. Une adaptation au cinéma a été annoncée en février 2024.",
  s_en:"A series by Jérémie Tchoua inspired by social issues, co-produced by IGIS. A cinema adaptation was announced in February 2024.",
  src:'https://afrique.le360.ma/culture/gabon-la-serie-obalango-bientot-adaptee-au-cinema_M6V7LFFFENGHJJWQBCF3J6VECQ/'},
 {id:'c16',info:1,t:'Le cavaleur et les siffleurs',k:'serie',y:2024,m:'masque',pal:['#5a0b2a','#120208','#f2efe6'],
  s:"Série gabonaise dans laquelle Tiss Warren Jazz a fait son entrée au petit écran (avril 2024).",
  s_en:"Gabonese series in which Tiss Warren Jazz made his TV debut (April 2024).",
  src:GM_GMT+'tiss-warren-jazz-fait-son-entree-au-petit-ecran-dans-la-serie-le-cavaleur-et-les-siffleurs/'},
 {id:'c17',info:1,t:'Boxing Libreville',k:'doc',y:2018,dir:'t6',m:'ville',pal:['#4a1a0a','#100503','#ff9a3a'],
  s:"Documentaire d'Amédée Pacôme Nkoulou, récompensé à plusieurs reprises.",
  s_en:"A documentary by Amédée Pacôme Nkoulou that has won several awards.",src:GM_WIKI},
 {id:'c18',info:1,t:'L’Ombre de Liberty',k:'film',y:2006,dir:'t4',m:'masque',pal:['#3a2a05','#0a0702','#fcd116'],
  s:"Film réalisé en collaboration par Imunga Ivanga et Philippe Mory.",
  s_en:"A film made in collaboration by Imunga Ivanga and Philippe Mory.",src:GM_WIKI},
 {id:'c19',info:1,t:"The Elephant’s Balls",k:'film',y:2001,dir:'t5',m:'foret',pal:['#2a4a12','#081003','#fcd116'],
  s:"Long-métrage de 2001 d'Henri-Joseph Koumba Bididi (titre cité d'après l'encyclopédie en anglais).",
  s_en:"A 2001 feature film by Henri-Joseph Koumba Bididi.",src:GM_WIKI},
 {id:'c20',info:1,t:'Dôlè',k:'film',y:2000,dir:'t4',m:'ocean',pal:['#0e5a6e','#04161c','#fcd116'],
  s:"Premier long-métrage gabonais depuis vingt ans, réalisé par Imunga Ivanga. Il a reçu des prix aux festivals de Carthage, de Cannes et de Milan.",
  s_en:"The first Gabonese feature film in two decades, directed by Imunga Ivanga. It won awards at the Carthage, Cannes and Milan festivals.",src:GM_WIKI},
 {id:'c21',info:1,t:'Ilombe',k:'film',y:1978,dir:'t19',m:'masque',pal:['#4a2a0a','#120a02','#d4a106'],
  s:"Film de Charles Mensah, tourné à l'époque où le président Omar Bongo et son épouse encourageaient le cinéma.",
  s_en:"A film by Charles Mensah, made when President Omar Bongo and his wife were encouraging filmmaking.",src:GM_WIKI},
 {id:'c22',info:1,t:'Les tams-tams se sont tus',k:'film',y:1972,dir:'t7',m:'foret',pal:['#5a6b0b','#141802','#fcd116'],
  s:"Film de Philippe Mory soutenu par la télévision nationale.",
  s_en:"A film by Philippe Mory supported by the national television company.",src:GM_WIKI},
 {id:'c23',info:1,t:'Carrefour humain',k:'film',y:1969,dir:'t8',m:'ville',pal:['#1a2350','#05070f','#3a75c4'],
  s:"Film de Pierre-Marie Dong soutenu par la télévision nationale.",
  s_en:"A film by Pierre-Marie Dong supported by the national television company.",src:GM_WIKI},
 {id:'c24',info:1,t:'La Cage (The Cage)',k:'film',y:1963,dir:'t7',m:'masque',pal:['#3b1236','#0b0410','#f2efe6'],
  s:"Long-métrage coproduit avec l'aide de Philippe Mory, présenté au Festival de Cannes 1963.",
  s_en:"A feature film co-produced with the help of Philippe Mory, entered at the 1963 Cannes Film Festival.",src:GM_WIKI}];

/* ===== TALENTS : personnalités RÉELLES (informations tirées des sources citées dans les fiches d'œuvres et d'actualités) =====
   Aucun nombre d'abonnés, âge ou formation n'est affiché tant qu'il n'est pas vérifié. */
GM.TALENTS = [
 {id:'t1',n:'Matamba Kombila',role:'director',hair:'wrap',pal:['#3b1236','#f2efe6'],films:['c2','c8','c9'],awards:[],
  bio:"Réalisatrice et productrice gabonaise, figure du cinéma social et documentaire en Afrique centrale. Auteure de « Sens Dessus Dessous », de « Mindoube » et du documentaire « Sur les traces du dos argenté ». Sa série est disponible sur sa chaîne YouTube officielle.",
  bio_en:"Gabonese director and producer, a leading name in social and documentary cinema in Central Africa. Author of \"Sens Dessus Dessous\", \"Mindoube\" and the documentary \"Sur les traces du dos argenté\". Her series is available on her official YouTube channel."},
 {id:'t2',n:'Serge Abessolo',role:'actor',hair:'short',pal:['#0b3d24','#fcd116'],films:[],
  awards:['Nommé aux Influence Awards 2023 (Abidjan)','Nommé aux Nollywood African Golden Awards 2023','Nommé à la 6e Nuit Ivoirienne du Septième Art (NISA), juin 2025'],
  bio:"Acteur gabonais de rayonnement international, il a joué Nestor Alanga dans la série ivoirienne « Buzz » (2024).",
  bio_en:"An internationally recognised Gabonese actor, he played Nestor Alanga in the Ivorian series \"Buzz\" (2024)."},
 {id:'t3',n:'Jean-Claude Mpaka',role:'actor',hair:'short',pal:['#1a2350','#3a75c4'],films:[],
  awards:['Nommé aux Nollywood African Golden Awards 2023'],
  bio:"Acteur gabonais marquant de plusieurs productions de CANAL+, dont « Mami Wata » et « Le Futur est à nous ». Il est mentor des étudiants du programme Art'Académie.",
  bio_en:"A Gabonese actor known for several CANAL+ productions including \"Mami Wata\" and \"Le Futur est à nous\". He mentors students of the Art'Académie programme."},
 {id:'t4',n:'Imunga Ivanga',role:'director',hair:'short',pal:['#0e5a6e','#fcd116'],films:['c18','c20'],
  awards:['« Dôlè » (2000) : prix aux festivals de Carthage, Cannes et Milan'],
  bio:"Cinéaste gabonais qui signe en 2000 « Dôlè », premier long-métrage gabonais depuis vingt ans. Il a codirigé « L'Ombre de Liberty » (2006) avec Philippe Mory et a été nommé directeur général de Gabon Télévision en 2014.",
  bio_en:"Gabonese filmmaker who directed \"Dôlè\" in 2000, the first Gabonese feature in twenty years. He co-directed \"L'Ombre de Liberty\" (2006) with Philippe Mory and became general director of Gabon Télévision in 2014."},
 {id:'t5',n:'Henri-Joseph Koumba Bididi',role:'director',hair:'short',pal:['#2a4a12','#fcd116'],films:['c19'],awards:[],
  bio:"Réalisateur gabonais de plusieurs courts-métrages et du long-métrage « The Elephant's Balls » (2001).",
  bio_en:"Gabonese director of several short films and the 2001 feature \"The Elephant's Balls\"."},
 {id:'t6',n:'Amédée Pacôme Nkoulou',role:'director',hair:'cap',pal:['#4a1a0a','#ff9a3a'],films:['c17'],
  awards:['« Boxing Libreville » (2018) : plusieurs récompenses'],
  bio:"Réalisateur du documentaire « Boxing Libreville » (2018), récompensé à plusieurs reprises.",
  bio_en:"Director of the documentary \"Boxing Libreville\" (2018), which has won several awards."},
 {id:'t7',n:'Philippe Mory',role:'actor',hair:'short',pal:['#3a2a05','#fcd116'],films:['c22','c24','c18'],awards:[],
  bio:"Premier acteur gabonais formé professionnellement. Il a fondé la Compagnie cinématographique du Gabon en 1962 et dirigé le Centre national du cinéma à sa création en 1975. Réalisateur de « Les tams-tams se sont tus » (1972), il a aussi collaboré à « L'Ombre de Liberty » (2006).",
  bio_en:"Gabon's first professionally trained actor. He founded the Compagnie cinématographique du Gabon in 1962 and headed the national film centre when it was created in 1975. Director of \"Les tams-tams se sont tus\" (1972), he also collaborated on \"L'Ombre de Liberty\" (2006)."},
 {id:'t8',n:'Pierre-Marie Dong',role:'director',hair:'short',pal:['#1a2350','#3a75c4'],films:['c23'],awards:[],
  bio:"Réalisateur de « Carrefour humain » (1969). Il a codirigé plusieurs films produits par Les Films Gabonais dans les années 1970.",
  bio_en:"Director of \"Carrefour humain\" (1969). He co-directed several films produced by Les Films Gabonais in the 1970s."},
 {id:'t9',n:'David Mboussou',role:'director',hair:'short',pal:['#1a2350','#3a75c4'],films:['c3'],awards:[],
  bio:"Réalisateur gabonais. « Afrotopia » est son premier long-métrage : avant-première à l'Institut français du Gabon fin novembre 2025, puis sélection au New York African Film Festival.",
  bio_en:"Gabonese director. \"Afrotopia\" is his first feature: previewed at the Institut français du Gabon in late November 2025, then selected for the New York African Film Festival."},
 {id:'t10',n:'Vincent Mbindzou',role:'director',hair:'cap',pal:['#5a6b0b','#fcd116'],films:['c7'],awards:[],
  bio:"Réalisateur du film « Koto et Kengue : les descendants » (2023), disponible en streaming sur TV5MONDE Afrique.",
  bio_en:"Director of \"Koto et Kengue : les descendants\" (2023), streaming on TV5MONDE Afrique."},
 {id:'t11',n:'Marlène Alène',role:'director',hair:'long',pal:['#163a6b','#e4002b'],films:['c10'],awards:[],
  bio:"Réalisatrice du film gabonais « Ovi », présenté en avant-première le 18 septembre 2024.",
  bio_en:"Director of the Gabonese film \"Ovi\", previewed on 18 September 2024."},
 {id:'t12',n:'Judicaël Nzamba Nzamba',role:'director',hair:'short',pal:['#6b0f2a','#fcd116'],films:['c11'],awards:[],
  bio:"Journaliste et réalisateur gabonais. Son film « Pour le meilleur et pas le pire » a été retenu au Fespaco, au Burkina Faso.",
  bio_en:"Gabonese journalist and director. His film \"Pour le meilleur et pas le pire\" was selected at Fespaco in Burkina Faso."},
 {id:'t13',n:'Melchy Obiang',role:'director',hair:'short',pal:['#1a1a5a','#3a75c4'],films:['c12'],awards:[],
  bio:"Réalisateur gabonais de « Le mal ne vient pas de loin », présenté en avant-première le 9 août 2023.",
  bio_en:"Gabonese director of \"Le mal ne vient pas de loin\", previewed on 9 August 2023."},
 {id:'t14',n:'Jérémie Tchoua',role:'director',hair:'short',pal:['#0b4a52','#00e0a0'],films:['c15'],awards:[],
  bio:"Jeune réalisateur gabonais de la série « O'balango », inspirée de faits de société, dont une adaptation au cinéma a été annoncée.",
  bio_en:"Young Gabonese director of the series \"O'balango\", inspired by social issues, for which a cinema adaptation was announced."},
 {id:'t15',n:'Médard Mouele',role:'actor',hair:'short',pal:['#4a2a0a','#d4a106'],films:[],awards:[],
  bio:"Docteur et enseignant de formation, l'un des rares comédiens gabonais à traverser le temps depuis une trentaine d'années. Il a joué dans les séries « Affaires voisines », « Pango » et « Waly » de l'IGIS, et dans les films « M-001 » et « Makika contre l'humanité ».",
  bio_en:"A doctor and teacher by training, one of the few Gabonese actors with a career spanning some thirty years. He has appeared in the IGIS series \"Affaires voisines\", \"Pango\" and \"Waly\", and in the films \"M-001\" and \"Makika contre l'humanité\"."},
 {id:'t16',n:'Eunice-Bertrand Biyoghe',role:'actress',hair:'long',pal:['#6b0f2a','#fcd116'],films:[],awards:[],
  bio:"Journaliste et chroniqueuse télé à l'émission « Le grand Bandja » sur Gabon 1ère, elle est aussi actrice de cinéma et a joué dans plusieurs séries gabonaises.",
  bio_en:"A journalist and TV columnist on the show \"Le grand Bandja\" on Gabon 1ère, she is also a film actress who has appeared in several Gabonese series."},
 {id:'t17',n:'Jardelle Oniane',role:'actress',hair:'afro',pal:['#5b0b3f','#fcd116'],films:[],awards:[],
  bio:"Diplômée des arts, actrice et créatrice de contenus gabonaise. En mars 2026, elle a déploré l'absence d'une véritable industrie cinématographique au Gabon.",
  bio_en:"A Gabonese arts graduate, actress and content creator. In March 2026 she lamented the lack of a real film industry in Gabon."},
 {id:'t18',n:'Latchow',role:'artist',hair:'cap',pal:['#0a3a4a','#00e0a0'],films:[],awards:[],
  bio:"Artiste, auteur, compositeur et producteur gabonais de hip-hop et d'afrobeat, de son vrai nom Régis Mussieliki. Il s'est fait connaître avec le groupe La Fuente avant son projet solo. Sa chaîne YouTube officielle compte parmi les plus vues du Gabon.",
  bio_en:"Gabonese hip-hop and afrobeat artist, songwriter, composer and producer, whose real name is Régis Mussieliki. He made his name with the group La Fuente before going solo. His official YouTube channel is among the most viewed in Gabon."},
 {id:'t19',n:'Charles Mensah',role:'director',hair:'short',pal:['#4a2a0a','#d4a106'],films:['c21'],awards:[],
  bio:"Cinéaste gabonais, réalisateur d'« Ilombe » (1978). À la tête du Centre national du cinéma gabonais (CENACI, devenu IGIS), il a lancé au début des années 1990 une restructuration du cinéma gabonais.",
  bio_en:"Gabonese filmmaker, director of \"Ilombe\" (1978). Heading the national film centre CENACI (later IGIS), he introduced new policies to restructure Gabonese cinema in the early 1990s."}];

/* Calendrier, palmarès et photos « people » : vides tant qu'aucune information réelle et datée n'est ajoutée.
   Calendrier : GM.RELEASES.push({id:'r1',at:new Date(2027,0,15,19,0).getTime(),k:'film',t:'Titre',place:'Lieu',ch:'mkb',m:'ville',pal:[...]}) */
GM.RELEASES = [];
GM.AWARDS = {edition:'',list:[]};
GM.PAPARAZZI = [];

/* Actualités du cinéma gabonais (résumés des articles cités, avec lien vers la source) */
GM.NEWS = [
 {at:new Date(2026,9,20,16,58).getTime(),c:'award',t:'« Mère de cœur » sacré Kamite de Bronze au RECICO 2026',t_en:'"Mère de cœur" wins the Bronze Kamite at RECICO 2026',
  x:"Le film gabonais « Mère de cœur » a été primé au festival RECICO 2026, à Cotonou, au Bénin.",x_en:"The Gabonese film \"Mère de cœur\" won an award at the RECICO 2026 festival in Cotonou, Benin.",
  m:'masque',pal:['#3b1236','#0b0410','#f2efe6'],src:GM_GMT+'recico-2026-le-film-gabonais-mere-de-coeur-sacre-kamite-de-bronze-au-benin-2/'},
 {at:new Date(2026,5,12,18,58).getTime(),c:'release',t:'« Mindoube » : quand nos déchets racontent qui nous sommes',t_en:'"Mindoube": when our waste tells who we are',
  x:"Le film « Mindoube » de Matamba Kombila interpelle sur les conséquences environnementales d'une décharge.",x_en:"Matamba Kombila's film \"Mindoube\" raises questions about the environmental consequences of a landfill.",
  m:'ville',pal:['#24512c','#061209','#c8e66a'],src:GM_GMT+'mindoube-quand-nos-dechets-racontent-qui-nous-sommes-par-matamba-kombila/'},
 {at:new Date(2026,3,13,13,42).getTime(),c:'festival',t:'« Afrotopia » sélectionné au New York African Film Festival',t_en:'"Afrotopia" selected for the New York African Film Festival',
  x:"Le film de David Mboussou a été retenu dans la programmation du festival new-yorkais.",x_en:"David Mboussou's film has been selected for the New York festival's programme.",
  m:'ville',pal:['#1a2350','#05070f','#3a75c4'],src:GM_GMT+'new-york-film-africain-afrotopia-selectionne-pour-une-projection-au-festival/'},
 {at:new Date(2025,11,17,12,20).getTime(),c:'release',t:'« Bouéma » et « Akomga » : double avant-première le 20 décembre',t_en:'"Bouéma" and "Akomga": double preview on 20 December',
  x:"Les cinéphiles gabonais étaient attendus le samedi 20 décembre 2025 pour la double avant-première des deux films.",x_en:"Gabonese film fans were invited on Saturday 20 December 2025 to the double preview of the two films.",
  m:'foret',pal:['#2a4a12','#081003','#fcd116'],src:GM_GMT+'gabon-bouema-et-akomga-la-double-avant-premiere-prevue-ce-20-decembre/'},
 {at:new Date(2025,10,26,11,56).getTime(),c:'release',t:'« Afrotopia » : avant-première à l\'Institut français du Gabon',t_en:'"Afrotopia": preview at the Institut français du Gabon',
  x:"Les 27 et 29 novembre 2025, l'Institut français du Gabon a accueilli l'avant-première d'« Afrotopia », premier long-métrage de David Mboussou.",x_en:"On 27 and 29 November 2025, the Institut français du Gabon hosted the preview of \"Afrotopia\", David Mboussou's first feature.",
  m:'ville',pal:['#1a2350','#05070f','#3a75c4'],src:GM_GMT+'afrotopia-le-film-gabonais-qui-veut-reveiller-les-consciences-en-avant-premiere/'},
 {at:new Date(2025,8,13,12,0).getTime(),c:'tv',t:'« Le chic, le choc, l’échec » entre sur TV5Monde',t_en:'"Le chic, le choc, l’échec" joins TV5Monde',
  x:"Une convention signée le 13 septembre 2025 à l'Institut français du Gabon prévoit la diffusion internationale de la saison 1 et un préachat de la saison 2 par TV5Monde.",x_en:"An agreement signed on 13 September 2025 at the Institut français du Gabon provides for international broadcast of season 1 and a pre-purchase of season 2 by TV5Monde.",
  m:'ville',pal:['#6b0f2a','#14030a','#fcd116'],src:'https://www.gabonreview.com/le-chic-le-choc-lechec-sur-tv5monde-le-cinema-gabonais-entre-dans-la-cour-des-grands/'},
 {at:new Date(2025,4,14,10,4).getTime(),c:'release',t:'« Sens Dessus Dessous » arrive gratuitement sur YouTube',t_en:'"Sens Dessus Dessous" arrives for free on YouTube',
  x:"Matamba Kombila met en ligne l'intégralité de sa mini-série de 9 épisodes, du 7 au 15 mai, sur sa chaîne YouTube officielle.",x_en:"Matamba Kombila puts her full 9-episode mini-series online, from 7 to 15 May, on her official YouTube channel.",
  m:'ville',pal:['#3b1236','#0b0410','#f2efe6'],src:'https://www.gabonreview.com/jeunes-sourds-reves-brises-et-espoirs-tetus-la-serie-sens-dessus-dessous-arrive-sur-youtube-ok/'},
 {at:new Date(2024,3,19,12,20).getTime(),c:'tv',t:'« Koto et Kengue : les descendants » en streaming sur TV5MONDE Afrique',t_en:'"Koto et Kengue: les descendants" now streaming on TV5MONDE Afrique',
  x:"Sorti en 2023, le film de Vincent Mbindzou est désormais disponible en streaming sur TV5MONDE Afrique.",x_en:"Released in 2023, Vincent Mbindzou's film is now available to stream on TV5MONDE Afrique.",
  m:'foret',pal:['#5a6b0b','#141802','#fcd116'],src:GM_GMT+'koto-et-kengue-les-descendants-desormais-en-streaming-sur-tv5monde-afrique/'}];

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

/* Radios gabonaises réelles.
   stream : flux audio lu directement dans le site (https, MP3/AAC).
   link   : page d'écoute officielle ou annuaire, ouverte dans un nouvel onglet quand aucun flux direct n'est vérifié.
   src    : source des informations. Les radios inscrites via un compte Radio s'ajoutent automatiquement en tête. */
GM.RADIOS = [
 {id:'rd_urban',n:'Urban FM',f:'104.5',city:'Libreville',g:'Radio privée orientée jeunesse et musiques urbaines, créée en 2010.',pal:['#1a2350','#fcd116'],
  stream:'https://studio.webradio.solutions:7013/stream',link:'https://www.surfmusic.de/radio-station/urban-fm-104-5,25166.html',src:'Music In Africa ; Surfmusic'},
 {id:'rd_gabon',n:'Radio Gabon',f:'',city:'Libreville',g:'Radio nationale publique (RTG), en ondes depuis 1959.',pal:['#0b3d24','#fcd116'],
  stream:'',link:'https://zeno.fm/radio/radio-gabon/',src:'Wikipedia ; Zeno.FM'},
 {id:'rd_africa',n:'Africa Radio (ex-Africa N°1)',f:'94.5',city:'Libreville',g:'Radio panafricaine fondée à Libreville en 1981, de retour sur le 94.5.',pal:['#4a1a0a','#ff9a3a'],
  stream:'',link:'https://streema.com/radios/Africa_No.',src:'Wikipedia ; Streema'},
 {id:'rd_hit',n:'Hit Radio Gabon',f:'98.5',city:'Libreville',g:'Radio musicale : hits et nouveautés.',pal:['#3a0a3a','#ff4fa3'],
  stream:'',link:'https://zeno.fm/radio/hit-radio-gabon/',src:'Music In Africa ; Zeno.FM'},
 {id:'rd_rbn',n:'Radio Bonne Nouvelle',f:'95.5',city:'Libreville',g:'Radio chrétienne communautaire.',pal:['#0a3a4a','#00e0a0'],
  stream:'',link:'https://onlineradiobox.com/ga/rbn/',src:'Online Radio Box'},
 {id:'rd_top',n:'TOP FM 105.5',f:'105.5',city:'Gabon',g:'Radio généraliste.',pal:['#2a2a0a','#fcd116'],
  stream:'',link:'https://zeno.fm/radio/top-fm-105-5/',src:'Zeno.FM'},
 {id:'rd_ndougou',n:'Radio Ndougou',f:'98.7',city:'Gamba',g:'Radio communautaire : information et débats.',pal:['#0a2a3a','#3a75c4'],
  stream:'',link:'https://zeno.fm/radio/radio-ndougou/',src:'Streema ; Zeno.FM'},
 {id:'rd_mimongo',n:'Radio Mimongo',f:'',city:'Mimongo',g:"L'actualité du département de l'Ogoulou.",pal:['#1a3a1a','#19c977'],
  stream:'',link:'https://zeno.fm/radio/radio-mimongo/',src:'Zeno.FM'}];

/* Partenaires institutionnels.
   signed:false affiche « Partenariat en cours » ; passez à true quand la convention est signée. */
GM.PARTNERS = {
 main:{n:'Ministère de la Jeunesse, des Sports, du Rayonnement culturel et des Arts',short:'Ministère de la Culture et des Arts',signed:false,
  x:'Partenaire institutionnel principal : promotion du cinéma, de la musique et des arts gabonais.',x_en:'Main institutional partner: promoting Gabonese film, music and arts.'},
 cities:GM.PROVINCES.map(([p,c])=>({n:'Mairie de '+c,p,c,signed:false}))};
})();
