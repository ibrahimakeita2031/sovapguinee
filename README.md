# SoPAV GUINÉE — Site vitrine V1.0 (starter)

## État
- Maquette web responsive en français et anglais.
- Logo fourni intégré dans `assets/logo-sopav.webp`.
- Visuel d'accueil local dans `assets/hero-agriculture.webp`.
- Navigation mobile et bascule FR/EN fonctionnelles.
- Configuration de base Firebase Hosting et règles Firestore fournies.
- Le formulaire est volontairement en mode démonstration : aucun message n'est envoyé tant que Firebase n'est pas configuré.

## Important — forfait Spark
Le projet est prévu pour commencer sur Firebase Spark. À la date du 18 décembre 2026, Cloud Storage for Firebase nécessite le forfait Blaze pour créer ou conserver l'accès à un bucket. Les images de cette première version sont donc des fichiers statiques servis par Hosting. Ne pas activer Storage sans décision explicite concernant la facturation.

## Créer le projet Firebase
1. Ouvrir https://console.firebase.google.com/ et créer le projet `sopav-guinee` (si l'identifiant est disponible).
2. Rester sur le forfait Spark.
3. Ajouter une application Web et récupérer la configuration Firebase.
4. Activer Authentication > Sign-in method > Email/Password.
5. Créer Cloud Firestore en mode production et choisir une région proche des utilisateurs et conforme aux exigences de résidence des données.
6. Copier les paramètres de l'application dans `firebase-config.example.js` (renommer ensuite en `firebase-config.js`).
7. Ne jamais rendre publique une clé de compte de service ni un secret d'administration.

## Déploiement Hosting
Prérequis : Node.js LTS et Firebase CLI.

```bash
npm install -g firebase-tools
firebase login
cp .firebaserc.example .firebaserc
firebase use --add
firebase deploy --only hosting,firestore:rules
```

Le nom de projet doit correspondre à l'ID réel choisi dans Firebase Console. Si `sopav-guinee` est indisponible, remplacer l'ID dans `.firebaserc` et dans la configuration Firebase.

## Étape suivante
Après création du projet, intégrer le SDK Firebase Web, connecter le formulaire à `contactRequests`, puis construire l'interface d'administration. Les droits administrateur doivent être attribués par des custom claims depuis un environnement privilégié (Admin SDK), jamais depuis le navigateur.


## Version 1.3 — Desktop + Mobile design
- Desktop presentation aligned with the approved wide-screen reference: green contact strip, social shortcuts, white navigation, panoramic hero, six service pillars and six activity cards in one row.
- Mobile presentation from V1.2 preserved, including the fixed five-item bottom navigation and two-column activity cards.
- Firebase configuration and Firestore rules remain unchanged.


## Version 1.4 — Responsive refinements
- Responsive breakpoints for wide desktop, standard desktop, tablet, mobile and compact phones.
- Tablet navigation collapses into an accessible toggle menu.
- Activity cards and service pillars reflow to suitable column counts at each width.
- Hero typography, image positioning, buttons, contact form and section spacing scale for smaller screens.
- Overflow safeguards and mobile safe-area spacing added.
- Existing desktop and mobile visual identity retained; Firebase configuration and Firestore rules are unchanged.


## Version 1.4 — Responsive refinement
- Added breakpoint-specific layouts for large desktop, laptop, tablet landscape/portrait, mobile, narrow phones and landscape phones.
- Navigation collapses to a touch-friendly menu on tablet widths before desktop navigation becomes crowded.
- Improved image scaling, text wrapping, form sizing, horizontal overflow prevention and small-screen spacing.
- Preserved the approved desktop and mobile visual identities and existing Firebase files.


## Version 1.5 — Mobile viewport correction
- Enforced full-width viewport behavior and removed min-width constraints that could shrink the rendered page.
- Made mobile navigation and bottom dock explicitly visible at phone breakpoints.
- Rebalanced hero, pillars, cards and contact sections for narrow screens.
- Updated viewport metadata with viewport-fit=cover.


## Version 1.6 — Android screenshot hotfix
- Explicitly forces phone layout below 768 CSS pixels, including 2-column activity cards, compact header, visible hamburger and fixed bottom navigation.
- Hides desktop-only contact/social strip items on phones.
- Adds six individual activity photos instead of reusing a single hero image or empty gradient placeholders.
- Adds stylesheet/script cache-busting query strings to avoid stale mobile CSS.


## Version 1.7 — Mobile text readability
- Increased mobile body copy, headings, labels, buttons and activity-card typography.
- Improved text contrast and line-height for readability on Android phones.
- Kept the desktop layout and existing mobile navigation structure.

# SoPAV GUINÉE — V2 (socle fonctionnel)

## Éléments ajoutés
- Connexion administrateur par Firebase Authentication (e-mail / mot de passe).
- Contrôle d'accès à l'administration par document nominatif `adminUsers/{uid}`.
- Tableau de bord : demandes entrantes, produits et actualités.
- Traitement des demandes (marquer comme traitée).
- Création et suppression des contenus Produits et Actualités.
- Affichage public des contenus marqués `published: true`.
- Formulaire de contact connecté à Firestore avec consentement de confidentialité obligatoire.
- Page de politique de confidentialité à faire valider avant publication.
- Règles Firestore renforcées : accès public limité aux contenus publiés, demandes privées et écritures de contenu réservées aux administrateurs.
- Configuration de déploiement Vercel ajoutée.

## Configuration Firebase obligatoire
1. Créer ou ouvrir le projet Firebase de SoPAV GUINÉE et rester sur Spark.
2. Ajouter une application Web Firebase.
3. Copier la configuration dans `firebase-config.js` (remplacer `VOTRE_API_KEY`, `VOTRE_PROJECT_ID` et `VOTRE_APP_ID`). Cette configuration Web est publique par conception ; ne jamais y mettre de clé privée.
4. Activer Authentication > Sign-in method > Email/Password.
5. Créer la base Cloud Firestore en mode production.
6. Déployer les règles : `firebase deploy --only firestore:rules`.
7. Dans Authentication, créer le compte e-mail/mot de passe du premier administrateur et copier son UID.
8. Dans Firestore Console, créer manuellement `adminUsers/{UID}` avec le champ booléen `active: true`. Les règles interdisent aux clients de créer ou modifier eux-mêmes cette liste.
9. Ouvrir `/admin.html` et se connecter avec ce compte.

## Déploiement Vercel + GitHub
- Importer le dossier du projet dans un dépôt GitHub appartenant à SoPAV GUINÉE.
- Importer le dépôt dans Vercel en conservant la racine du projet et sans commande de build (site statique).
- Ajouter le domaine après validation de sa propriété et de sa configuration DNS.
- Ne jamais publier un fichier contenant des secrets de service account.

## Limite Firebase Spark / médias
Le projet évite Firebase Storage. Les visuels sont servis depuis `assets/` ou depuis une URL publique validée. Les images téléversées depuis l'administration ne sont donc pas prises en charge. Vérifier les quotas et conditions actuels de Firebase Spark avant d'activer tout service supplémentaire.

## Tests avant mise en ligne
- Tester le formulaire avec une configuration Firebase réelle et vérifier l'apparition de la demande dans `contactRequests`.
- Tester qu'un visiteur non connecté ne peut ni lire les demandes ni écrire dans les contenus.
- Tester qu'un compte sans document `adminUsers/{uid}` ne peut pas ouvrir l'administration.
- Tester la publication/dépublication d'un produit et d'une actualité.
- Vérifier les pages sur Android, iOS, tablette et desktop.
- Compléter les informations légales, les coordonnées, les contenus, les traductions et la politique de confidentialité avant publication.

## Limites connues de cette livraison
Cette V2 fournit un socle fonctionnel d'administration pour les produits, actualités et demandes de contact. La gestion complète des partenaires, vidéos, activités détaillées, newsletter, témoignages, export avancé, audit complet et dépôt de fichiers doit faire l'objet d'une phase complémentaire. Le projet ne peut pas se connecter à un Firebase réel tant que la configuration du projet n'a pas été fournie.


## V2.2 — Corrections des interactions et boutons
- Navigation ancre rendue explicite, fermeture du menu mobile après sélection, état actif de la navigation mobile.
- Sélecteur FR/EN fonctionnel avec mémorisation locale de la langue.
- Initialisation Firebase différée : le site public, son menu et les traductions restent utilisables même si Firebase n'est pas encore configuré.
- Formulaire : validation, indicateur de traitement, enregistrement Firestore lorsque Firebase est configuré ; aucun faux message de succès lorsque la configuration manque.
- Chargement dynamique des produits et actualités publiés.
- Administration : connexion, déconnexion, vérification du profil admin actif, onglets, traitement des demandes, publication et suppression avec gestion des erreurs.
- Règles Firestore : les permissions administrateur exigent maintenant un compte actif.
- Les icônes des réseaux sociaux restent visuelles tant que les véritables URL officielles ne sont pas fournies.

### Configuration obligatoire avant tests Firebase
1. Remplacer les valeurs d'exemple dans `firebase-config.js`.
2. Activer Email/Password dans Firebase Authentication.
3. Créer Firestore et déployer `firestore.rules`.
4. Créer le compte dans Authentication, puis ajouter `adminUsers/{UID}` avec `{ active: true }` depuis la console Firebase.
5. Héberger le site via un serveur HTTPS (Vercel ou serveur local), pas en ouvrant directement le fichier HTML.

## V2.5 — évolution vers une plateforme agricole
- Catalogue avec recherche textuelle et filtres par catégorie.
- Mise en avant de la filière palmier à huile et intégration des trois visuels fournis : graines germées, semences conditionnées et fruits.
- Fiches produits administrables avec référence, unité, disponibilité, prix facultatif et URL de fiche technique.
- Administration : recherche des demandes, export CSV, compteur des demandes à traiter, publication/dépublication des contenus.
- Les prix et disponibilités restent à confirmer par SoPAV avant publication.

### Configuration et limites
Firebase doit être configuré dans `firebase-config.js`. L’accès administrateur nécessite un utilisateur Firebase Auth et un document `adminUsers/{uid}` avec `active: true`, créé manuellement par le propriétaire du projet. Les images et PDF sont référencés par URL publique ; aucun téléversement Firebase Storage n’est activé dans cette version. Les fonctions de messagerie e-mail/WhatsApp automatisées, facturation, stocks transactionnels et portail client nécessitent une phase dédiée et des choix métier.


## Version 2.7 — galerie SoPAV palmier à huile
- Intégration des photographies transmises par SoPAV GUINÉE dans les cartes du catalogue et une galerie dédiée.
- Galerie responsive : pépinière, graines germées, conditionnement, jeunes plants, fruits et régimes de palmiers adultes.
- Les visuels sont optimisés localement et ne dépendent pas d’un service d’images externe.


## Version 2.7 — Catalogue photo SoPAV
- Ajout des 10 photographies originales reçues le 18 décembre 2026, optimisées en WebP et intégrées à la galerie palmier/cocotier.
- Galerie responsive adaptée aux mobiles et tablettes.
- Administration : sélection d’images du site, aperçu avant enregistrement, modification des produits/actualités existants, publication/dépublication et suppression.
- Les prix et disponibilités restent à confirmer ; aucune valeur commerciale n’est inventée.
- Architecture conservée : Vercel + GitHub + Firebase Authentication + Cloud Firestore (Spark).


## Version 2.10 — Carrousel agricole
La galerie palmier à huile devient un carrousel horizontal de 28 visuels, utilisable au tactile, à la souris et au clavier. Les 9 nouveaux visuels sont fournis en WebP. Voir NOTES_V2.10.txt.


## Version 2.15 — Expérience mobile premium
- Refonte de la navigation smartphone avec en-tête compact, menu déroulant et barre inférieure à cinq accès rapides.
- Bannière d’accueil immersive, boutons larges, tuiles de catégories, catalogue en deux colonnes et filtres horizontaux.
- Galerie palmier à huile et vidéothèque adaptées au défilement tactile.
- Styles spécifiques aux petits écrans, prise en charge des safe areas et réduction des animations.
- Les fonctions et la configuration Firebase existantes sont conservées.


## Version 2.18 — Conformité au cahier des charges
Voir `CONFORMITE_CAHIER_DES_CHARGES.md` (comparaison point par point) et `NOTES_V2.18.txt`.
- Coordonnées, WhatsApp et réseaux sociaux : `js/site-config.js` (champ vide = élément masqué).
- Contenus administrables supplémentaires : partenaires, témoignages, documents ; newsletter ; devis en ligne.
- PDF et logos : placer les fichiers dans `documents/` ou `assets/`, déployer, puis saisir le chemin dans l’administration (pas de Firebase Storage sur le forfait Spark).
- **Déployer aussi `firestore.rules`** : les nouvelles collections et champs sont refusés tant que les règles ne sont pas à jour.
- Précision : l’ancienne mention « icônes de réseaux sociaux uniquement visuelles » est obsolète ; elles sont désormais des liens réels.


## Préparation V3.0 — plateforme commerciale

Consulter `CAHIER_DE_DEVELOPPEMENT_V3.0.md` et `ROADMAP_V3.0.md` pour le périmètre commercial, l'architecture Firebase, les étapes de réalisation, les critères de recette et les informations à fournir. Ces documents préparent le développement ; ils ne signifient pas que les fonctionnalités V3.0 sont déjà implémentées.


## Commentaire stratégique V3.0

Lire `COMMENTAIRE_STRATEGIQUE_V3.0.md` : vision commerciale, recommandations prioritaires, parcours client et exigences techniques.

## V3.0.1 — Fiabilisation initiale

Cette livraison conserve la base V2.22 et ajoute une première passe de fiabilisation : initialisation Firebase plus robuste, honeypot sur le formulaire de contact, dédoublonnage de la newsletter par identifiant SHA-256, neutralisation des formules CSV et versionnement des ressources navigateur. Voir `NOTES_V3.0.1.txt`.

**Important :** `firebase-config.js` contient toujours des valeurs de remplacement. La livraison n'est pas prête pour une mise en production Firebase tant que le projet réel n'est pas renseigné, que les règles ne sont pas publiées et que les scénarios de test ne sont pas validés.


## V3.0.2 — Bannière à textes variables
Chaque image du carrousel d’accueil affiche désormais un titre et un descriptif propres, en français et en anglais. Voir `NOTES_V3.0.2_CARROUSEL_TEXTES.txt`.


## V3.0.3 — Contact mobile
Correction de l'espace inférieur du formulaire pour que le consentement et le bouton d'envoi restent accessibles au-dessus du dock mobile.


## V3.0.5 — Carrousel agricole enrichi
La bannière d’accueil comprend désormais 14 images avec textes français/anglais synchronisés et indicateurs générés automatiquement. Voir `NOTES_V3.0.5_CARROUSEL_14_IMAGES.txt`.


## V3.0.6 — Photos SoPAV optimisées
Huit photos fournies ont été optimisées en WebP et ajoutées au carrousel, désormais composé de 22 images. Voir `NOTES_V3.0.6_PHOTOS_UTILISATEUR_OPTIMISEES.txt`.


## V3.0.7 — Optimisation globale des images
Les 59 images du dossier `assets` ont été compressées et redimensionnées en WebP, avec les noms conservés pour maintenir les références du site. Voir `NOTES_V3.0.7_OPTIMISATION_GLOBALE_IMAGES.txt`.


## V3.0.8 — Correction du menu hamburger
Gestion tactile et clavier renforcée, panneau de navigation prioritaire, ancres vérifiées et cache CSS/JS actualisé. Voir `NOTES_V3.0.8_CORRECTION_MENU_HAMBURGER.txt`.


## V3.0.9 — Réparation menu et transitions
Carrousel JavaScript réécrit après détection d’un bloc mal formé, navigation hamburger simplifiée et défilement natif restauré. Voir `NOTES_V3.0.9_REPARATION_MENU_TRANSITIONS.txt`.


## V3.1.0 — Photos de terrain ajoutées
Huit nouvelles photos fournies ont été optimisées en WebP et ajoutées au carrousel d’accueil. Voir `NOTES_V3.1.0_NOUVELLES_PHOTOS_CARROUSEL.txt`.
