/* Gabao Movies — réglages de la plateforme (à modifier ici, nulle part ailleurs)
   Développé par Lionel Concept */
'use strict';
window.GM = window.GM || {};
GM.CONFIG = {
 /* Base de données Supabase : laissez vide pour le mode démonstration (données gardées dans le navigateur).
    Supabase › Project Settings › API : copiez « Project URL » et la clé « anon public ». */
 supabaseUrl: '',
 supabaseKey: '',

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

 /* Compteur de visites affiché dans le header.
    Service gratuit de compteur (API « abacus ») : une visite est comptée une fois par session de navigation.
    namespace / key : identifiants uniques de VOTRE compteur (lettres, chiffres, tirets). enabled:false masque le compteur.
    Si le service est injoignable, le site affiche le nombre de visites enregistrées sur l'appareil du visiteur. */
 visits: {
  enabled: true,
  endpoint: 'https://abacus.jasoncameron.dev',
  namespace: 'gabao-movies-lionel-concept',
  key: 'visites'
 },

 /* true : chaque publication attend la validation du back-office avant d'être visible */
 moderation: false
};
