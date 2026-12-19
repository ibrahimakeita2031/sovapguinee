# SOPAV GUINÉE V3.0 — Cahier de préparation du développement

**Orientation : commerciale — périmètre : transformation complète — base de départ : V2.22**

## 1. Objectif produit

Faire évoluer le site vitrine SoPAV GUINÉE vers une plateforme commerciale agricole qui :
- attire des visiteurs qualifiés depuis Google et les réseaux sociaux ;
- présente les produits et services avec des informations vérifiées ;
- transforme les consultations en demandes de prix, devis et commandes ;
- permet à l'équipe SoPAV de suivre les prospects et demandes ;
- conserve les pages institutionnelles, l'identité visuelle, le bilinguisme et les fonctionnalités existantes.

La V3.0 ne doit pas inventer les stocks, les prix, les certifications, les partenaires, les témoignages ou les performances de l'entreprise. Les contenus commerciaux doivent être validés par SoPAV.

## 2. Base existante à préserver

La V2.22 contient déjà :
- site responsive et navigation mobile ;
- pages d'accueil, présentation, vision/mission/valeurs, activités, produits, services, actualités, vidéos, partenaires, témoignages, documents et contact ;
- interface d'administration avec connexion Firebase Authentication ;
- contenus publics administrables dans `publicContent/{type}/items/{id}` ;
- demandes de contact/devis dans `contactRequests` ;
- abonnements newsletter dans `newsletterSubscribers` ;
- règles Firestore avec contrôle administrateur ;
- configuration Vercel et Firebase Hosting ;
- contenus FR/EN et ressources photographiques locales.

**Stratégie :** enrichir les fichiers existants par étapes, garder une sauvegarde V2.22 et ne supprimer aucune collection, route, traduction, image ou fonctionnalité sans validation et migration documentée.

## 3. Périmètre fonctionnel V3.0

### A. Vitrine commerciale
- Accueil orienté conversion : proposition de valeur, produits vedettes, activités, preuves de confiance vérifiées et appels à l'action.
- Bandeau de contact, WhatsApp, navigation desktop et dock mobile.
- Pages de destination dédiées aux principales filières et catégories.
- Appels à l'action visibles : « Demander un devis », « Commander », « Contacter SoPAV ».

### B. Catalogue agricole
- Catégories administrables : palmier à huile, cocotier, cultures vivrières, plants fruitiers, élevage, semences/intrants et matériel agricole.
- Recherche par nom, catégorie et mots-clés.
- Fiches détaillées : titre, description, catégorie, référence/SKU, unité, disponibilité, prix facultatif, galerie d'images, fiche technique, conditions et zone de disponibilité.
- Prix et stocks non affichés comme confirmés sans validation de l'équipe.
- Bouton de demande de prix depuis chaque fiche, avec produit prérempli.

### C. Panier de demande et commandes commerciales
Première version sans paiement en ligne :
- panier local temporaire, clairement présenté comme une demande et non une vente confirmée ;
- choix de quantités et unités ;
- formulaire de demande : nom, téléphone, e-mail facultatif, localité, mode de contact, notes et consentement ;
- récapitulatif avant envoi ;
- création d'une demande commerciale dans Firestore ;
- référence de demande affichée au client ;
- message WhatsApp prérempli comme canal alternatif, sans prétendre qu'un message a été envoyé automatiquement ;
- états de suivi internes : nouvelle, en cours, devis envoyé, acceptée, clôturée, annulée.

Le statut « commande confirmée » ne sera utilisé qu'après validation manuelle par SoPAV.

### D. CRM léger et administration
- tableau de bord avec demandes récentes et tâches à traiter ;
- recherche et filtres par date, statut, produit et localité ;
- fiche prospect avec coordonnées et historique des demandes ;
- notes internes réservées aux administrateurs ;
- export CSV des demandes ;
- édition des produits, prix, disponibilités et contenus ;
- journal des actions administratives sensibles ;
- rôles à prévoir : administrateur et opérateur commercial, après définition des responsabilités.

### E. Acquisition et fidélisation
- SEO technique : titres, descriptions, URL propres, canonical, sitemap, robots, données structurées pertinentes.
- pages de catégorie et fiches produits indexables ;
- Open Graph pour les partages WhatsApp/Facebook ;
- actualités et guides agricoles ;
- newsletter avec consentement explicite et mécanisme de désinscription à définir ;
- événements de mesure : consultation produit, recherche, clic WhatsApp, début et envoi de demande.
- tableau de bord d'audience via une solution d'analyse configurée et consentie ; aucun chiffre fictif affiché.

### F. Médias et confiance
- galerie optimisée, vidéos YouTube intégrées sans lecture automatique avec son ;
- photos authentiques de SoPAV et des activités, avec légendes ;
- partenaires et témoignages uniquement après autorisation ;
- coordonnées, zones d'intervention et liens cartographiques vérifiés.

## 4. Architecture Firebase cible

### Collections proposées

| Collection | Usage | Accès |
|---|---|---|
| `publicContent/products/items/{id}` | Catalogue publié | Lecture publique si publié ; écriture admin |
| `publicContent/news/items/{id}` | Actualités | Lecture publique si publié ; écriture admin |
| `contactRequests/{id}` | Formulaires existants | Création publique validée ; lecture admin |
| `newsletterSubscribers/{id}` | Abonnés existants | Création validée ; lecture admin |
| `salesRequests/{id}` | Demandes de commande/devis | Création publique strictement validée ; lecture/traitement admin |
| `customerProfiles/{uid}` | Profil client si comptes clients activés plus tard | Accès limité au propriétaire et admin |
| `adminUsers/{uid}` | Autorisations administrateur existantes | Lecture de son propre statut ; écriture interdite au navigateur |
| `adminAuditLogs/{id}` | Journal des actions | Lecture admin ; création contrôlée |

### Modèle minimal `salesRequests`

- `reference` : identifiant lisible et non sensible ;
- `customerName`, `phone`, `email` facultatif ;
- `locality`, `preferredContact`, `message` ;
- `items[]` : `productId`, `productTitleSnapshot`, `skuSnapshot`, `unitSnapshot`, `quantity` ;
- `status` initial `nouvelle` ;
- `language`, `privacyConsent`, `createdAt` ;
- champs internes `assignedTo`, `internalNote`, `updatedAt` uniquement modifiables par rôles autorisés.

Ne jamais faire confiance au prix, au statut, à l'identité admin ou aux totaux calculés côté navigateur. Les règles doivent limiter les champs et types acceptés. Les transitions de statut et les notes internes sont réservées au personnel autorisé.

### Authentification et règles
- garder Email/Mot de passe pour l'administration existante ;
- aucune auto-inscription d'administrateur ;
- provisionnement des rôles par une procédure propriétaire sécurisée ;
- règles Firestore refusant tout accès non explicitement autorisé ;
- tester les règles avec Firebase Emulator Suite avant publication ;
- ne jamais placer de clé privée/service account dans le site public.

## 5. Contraintes Firebase Spark et hébergement

- Continuer avec Firestore et Firebase Authentication.
- Ne pas activer Cloud Storage for Firebase tant que le propriétaire n'a pas accepté le forfait Blaze et ses coûts.
- Pour les images : conserver les ressources locales optimisées du site ou utiliser un hébergement externe choisi et maîtrisé ; ne pas exposer de liens privés.
- Les emails transactionnels automatiques et fonctions serveur nécessitent une vérification des services disponibles, quotas et éventuels coûts. Prévoir d'abord l'administration des demandes et WhatsApp.
- Vercel peut publier le site statique ; Firebase reste le backend. Firebase Hosting peut rester une option de déploiement documentée, sans multiplier les environnements de production.
- Choisir un seul domaine canonique et configurer les redirections HTTPS.

## 6. Parcours client cible

1. Le visiteur arrive depuis Google, Facebook, TikTok, YouTube ou WhatsApp.
2. Il consulte une page de filière ou une fiche produit.
3. Il demande un prix ou ajoute des articles à sa demande.
4. Il fournit ses coordonnées et consent au traitement de sa demande.
5. Il reçoit une référence de demande et les coordonnées de SoPAV.
6. L'équipe commerciale voit la demande dans l'administration.
7. Un opérateur contacte le prospect, confirme disponibilité et prix, puis met à jour le statut.
8. Les statistiques mesurent les consultations et demandes, sans exposer les données personnelles.

## 7. Phasage de développement

### Phase 0 — Audit et sauvegarde
- figer V2.22 ;
- inventorier pages, scripts, collections, règles et paramètres de déploiement ;
- vérifier les liens, formulaires, traductions, mobile et desktop ;
- sauvegarder les données Firestore avant toute migration ;
- vérifier les identifiants réels du projet Firebase et du domaine.

### Phase 1 — Conversion du site public
- accueil commercial ;
- catégories et fiches produits ;
- CTA cohérents et WhatsApp ;
- pages SEO dédiées ;
- optimisation de performance et accessibilité.

### Phase 2 — Demandes commerciales
- panier de demande ;
- validation formulaire ;
- collection `salesRequests` et règles ;
- référence de demande ;
- intégration dans l'administration.

### Phase 3 — CRM et administration
- filtres, recherche, assignation, notes internes ;
- statuts et historique ;
- export et tableau de bord commercial ;
- permissions par rôle si validées.

### Phase 4 — Acquisition et fidélisation
- SEO approfondi ;
- actualités et guides ;
- partage social ;
- analytics avec consentement ;
- newsletter et suivi de désinscription.

### Phase 5 — Recette et déploiement
- tests sur Android, iPhone, tablette et desktop ;
- tests Firebase Emulator et règles ;
- tests formulaires, demande, statuts, FR/EN ;
- vérification des performances, liens, SEO et sécurité ;
- déploiement progressif, sauvegarde et plan de retour arrière.

## 8. Critères d'acceptation

- Toutes les pages et fonctions V2.22 restent accessibles.
- Aucun produit, prix, stock, partenaire, témoignage ou résultat commercial fictif.
- Catalogue utilisable au clavier et sur écran tactile.
- Demande commerciale envoyée une seule fois et référence affichée.
- Un visiteur ne peut lire ni modifier les demandes d'autrui.
- Un opérateur ne peut pas modifier les rôles administrateurs.
- Les champs internes ne sont jamais visibles publiquement.
- FR/EN couvre les nouveaux écrans et messages.
- Aucun débordement horizontal ni barre fixe masquant le contenu sur mobile.
- Tests de règles Firestore réussis avant mise en production.
- Déploiement réversible avec sauvegarde de V2.22.

## 9. Informations à obtenir avant activation commerciale

1. Numéro WhatsApp officiel et téléphone commercial.
2. Adresse e-mail commerciale.
3. Liste validée des produits réellement vendus, unités et catégories.
4. Prix publics éventuels, ou confirmation que tous les prix sont « sur demande ».
5. Disponibilités réelles et zones de livraison/intervention.
6. Coordonnées et horaires de l'équipe commerciale.
7. Logo et liens officiels des réseaux sociaux.
8. Conditions de vente, livraison, retours et confidentialité.
9. Identifiant réel du projet Firebase et configuration web (la configuration présente dans l'archive est encore un modèle `VOTRE_API_KEY`).
10. URL de production choisie entre Vercel et Firebase Hosting et domaine canonique.

## 10. Hors périmètre de la première livraison V3.0

- paiement en ligne et portefeuille ;
- gestion d'entrepôt ou comptabilité complète ;
- livraison avec géolocalisation temps réel ;
- comptes clients avec mot de passe ;
- application mobile native ;
- automatisations e-mail/SMS payantes.

Ces modules pourront être étudiés séparément après validation du processus commercial et du budget.

---
**État du document :** préparation fonctionnelle et technique. Ce document n'affirme pas que les fonctions V3.0 sont déjà codées ou déployées. La base de code V2.22 est conservée comme point de départ.
