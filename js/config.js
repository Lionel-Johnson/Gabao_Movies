/* Gabao Movies — réglages de la plateforme (à modifier ici, nulle part ailleurs)
   Développé par Lionel Concept */
'use strict';
window.GM = window.GM || {};
GM.CONFIG = {
 /* Base de données Supabase : laissez vide pour le mode démonstration (données gardées dans le navigateur).
    Supabase › Project Settings › API : copiez « Project URL » et la clé « anon public ». */
 supabaseUrl: 'https://zxbkywjnnhlbmxcxuhdf.supabase.co',
 supabaseKey: 'sb_publishable_DOai7yB5l7yyKpj8HuHoog_zmJULchT', // clé publique (publishable) : sans danger dans le navigateur, la sécurité repose sur les règles RLS

 /* Code d'accès au back-office (admin.html) en mode démonstration. CHANGEZ-LE avant la mise en ligne.
    Avec Supabase, l'accès passe par un compte dont le rôle est « admin » (voir supabase/schema.sql). */
 adminPin: '2026',

 /* Numéros qui REÇOIVENT l'argent (compte marchand de Gabao Movies) */
 pay: {
  airtel: '074129812', airtelShow: '074 12 98 12', // Airtel Money
  moov: '', moovShow: ''                             // Moov Money : à renseigner quand le numéro sera ouvert
 },

 /* Logos des opérateurs : fichiers locaux d'abord, sinon l'image en ligne, sinon le nom écrit. */
 payLogos: {
  airtel: ['assets/pay/airtel-money.png', 'https://jacktembo.github.io/PaymentAssets/img/AIRTEL%20MONEY-p-500.png'],
  moov:   ['assets/pay/moov-money.png',   'https://jacktembo.github.io/PaymentAssets/img/Moov_AfricaLayer_1-3-p-500.png']
 },

 /* Flux audio des radios (lecture en direct dans la page Radio).
    Une adresse https par radio, ou une liste d'adresses de secours : ['https://…', 'https://…'].
    Laissez '' : le site cherche alors lui-même un flux public dans l'annuaire ouvert Radio Browser (une adresse fixée ici est toujours prioritaire).
    Les identifiants sont ceux de GM.RADIOS dans js/data.js. */
 radioStreams: {
  rd1: '',  // Africa N°1
  rd2: '',  // Radio Gabon
  rd3: '',  // Hit Radio Gabon
  rd4: '',  // Urban FM
  rd5: '',  // Top FM
  rd6: '',  // Nostalgie Gabon
  rd7: '',  // Radio Bonne Nouvelle
  rd8: '',  // Radio Émergence
  rd9: ''   // Eben Radio
 },

 /* Modèle économique (FCFA). Toutes les valeurs sont modifiables. */
 fees: {
  signupViewer: 0,      // inscription Internaute : gratuite (plus d'audience = plus de ventes)
  signupPro: 1000,      // inscription des comptes professionnels (cinéaste, artiste, chaîne, radio, prestataire)
  publish: 5150,        // frais de publication d'une vidéo
  commission: 20,       // % gardé par Gabao Movies sur chaque vente de film payant
  servicePct: 10,       // % de frais de mise en relation sur le tarif d'un prestataire
  serviceMin: 2000,     // minimum des frais de mise en relation
  serviceAuto: 3000     // frais si le client laisse Gabao Movies choisir le prestataire
 },

 /* true : chaque publication attend la validation du back-office avant d'être visible */
 moderation: false
};
