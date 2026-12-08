# Gabao_Movies
# Gabao Movies

**La plateforme gabonaise du cinéma, de la musique et des arts, faite au Gabon, pour le Gabon.**

Gabao Movies réunit au même endroit les films, séries, documentaires et clips gabonais, les cinéastes, artistes et producteurs qui les créent, les chaînes et radios qui les diffusent, et les prestataires qui les font vivre. Tout est pensé pour le téléphone et pour le paiement par Mobile Money.

> Développé par **Lionel Concept** — IT · NTIC · Digitalisation · Infographie & audiovisuel
> 📞 074 12 98 12 · ✉️ lionelconcept1@gmail.com
> © Propriété intellectuelle de Lionel Concept.

---

## 1. Notre vision

Le Gabon regorge d'histoires, de voix et de talents, mais ses créateurs manquent d'une vitrine nationale, d'un moyen simple d'être payés pour leur travail et d'un lieu où se rencontrer. Gabao Movies veut devenir **la maison numérique de la création gabonaise** :

- que chaque Gabonais puisse regarder, écouter et découvrir sa culture depuis son téléphone ;
- que chaque créateur — cinéaste, artiste, producteur, chaîne, radio — puisse publier, être vu et être rémunéré ;
- que l'économie de la création (tournage, décor, musique, événementiel) trouve ses prestataires au même endroit ;
- que la mémoire audiovisuelle du pays soit valorisée et transmise.

## 2. Notre contribution nationale

| Enjeu national | Ce que fait Gabao Movies |
|---|---|
| **Rayonnement culturel** | Met en avant le cinéma, la musique et les arts du Gabon, en français et en anglais, auprès du public gabonais et de la diaspora. |
| **Mémoire et patrimoine** | Présente des profils réels de cinéastes, artistes et producteurs gabonais, avec leurs œuvres et leurs sources. |
| **Emploi et revenus des créateurs** | Permet de publier des œuvres en accès gratuit ou payant, avec encaissement par Mobile Money. |
| **Économie créative locale** | Met en relation clients et prestataires (tournage, décor, son, événementiel) via un service de mise en relation. |
| **Inclusion numérique** | Interface légère conçue pour le mobile, inscription par numéro de téléphone, paiement Airtel Money (Moov Money prévu). |
| **Souveraineté des contenus** | Les médias gabonais (Groupe Gabon Télévisions, Gabon Première, Gabon Culture, Télé Africa, Média+) et les radios y sont visibles dans un espace national. |
| **Partenariats institutionnels** | Ouverte au ministère en charge de la culture et aux mairies des neuf chefs-lieux de province. |

## 3. Les avantages du site

**Pour le public**
- Médiathèque de films, séries, documentaires, courts métrages et clips ; aperçu avant achat.
- Calendrier des sorties avec rappels.
- Annuaire des talents : biographies, œuvres, sources.
- Radios gabonaises et salons de discussion entre inscrits.
- Pass d'accès mensuel ou achat à l'unité.
- Gratuit à l'inscription pour l'internaute.

**Pour les créateurs et professionnels**
- Publication de vidéos, affiches et logos depuis le téléphone.
- Vente directe des œuvres, avec suivi des ventes.
- Profil public (chaîne, radio, artiste, prestataire).
- Visibilité auprès des partenaires et du public.

**Pour les partenaires et institutions**
- Page Partenaires : institution principale, partenaires médiatiques, mairies, partenaires techniques.
- Statut de chaque partenariat (« en cours » ou « signé ») modifiable.

**Pour l'administration**
- Tableau de bord réservé aux administrateurs (bouton « Admin » visible uniquement pour eux).
- Gestion des membres, des vidéos, des paiements, des demandes de services et de partenariat.
- Un **administrateur principal protégé** : aucun autre administrateur ne peut le bannir, le retirer ni modifier ses droits.

## 4. Modèle économique (modifiable dans `js/config.js`)

| Élément | Valeur actuelle |
|---|---|
| Inscription internaute | Gratuite |
| Inscription professionnelle | 1 000 FCFA |
| Frais de publication d'une vidéo | 5 150 FCFA |
| Commission sur les ventes | 20 % |
| Pass d'accès | 5 000 FCFA pour 30 jours |
| Frais de mise en relation (services) | 10 % (minimum 2 000 FCFA) |

Les paiements arrivent sur le compte marchand de Gabao Movies (Airtel Money) et sont validés par le back-office.

## 5. Technologie

- **Front-end** : HTML, CSS et JavaScript sans framework, hébergé sur GitHub Pages.
- **Base de données** : Supabase (PostgreSQL, authentification, stockage, temps réel).
- **Sécurité** : règles RLS sur chaque table, droits d'administrateur vérifiés côté serveur, coordonnées personnelles séparées et lisibles par l'administration seule.
- **Mode démonstration** : sans Supabase, le site fonctionne dans le navigateur (données locales).

### Mise en route

1. Dans Supabase, exécuter `supabase/schema.sql` (tables, règles de sécurité, stockage).
2. Renseigner l'URL et la clé publique dans `js/config.js`.
3. Désactiver « Confirm email » (Authentication › Providers › Email) : les comptes utilisent `téléphone@gabaomovies.app`.
4. S'inscrire, puis ajouter son compte dans la table `admins` (premier compte = administrateur principal).
5. Déposer les logos officiels des chaînes dans `assets/logos/` (voir `assets/logos/LISEZMOI.txt`).

## 6. Données et contenus

Les profils de cinéastes, artistes, chaînes et radios sont **réels et sourcés** ; aucun chiffre n'est inventé (pas d'abonnés fictifs). Les titres du catalogue restent des **exemples** jusqu'à publication de vrais contenus. Les logos et noms des partenaires ne sont utilisés qu'avec leur accord.

## 7. Feuille de route

- Flux audio officiels des radios partenaires.
- Moov Money en plus d'Airtel Money.
- Conventions signées avec les chaînes, le ministère et les mairies.
- Photos et portraits fournis par les artistes eux-mêmes.
- Palmarès et événements réels (Gabao Awards).

---

*Gabao Movies — la création gabonaise, à portée de téléphone.*