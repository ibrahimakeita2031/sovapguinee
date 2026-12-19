# SOPAV GUINÉE V3.0 — Plan de livraison

| Lot | Livrable | Dépendance / validation |
|---|---|---|
| 0 | Audit, sauvegarde, inventaire technique | Accès projet Firebase et domaine |
| 1 | Vitrine commerciale, catégories et fiches produits | Produits, photos et textes validés |
| 2 | Panier de demande et `salesRequests` | Champs du formulaire et règles Firestore validés |
| 3 | CRM commercial dans l'administration | Rôles et processus de traitement validés |
| 4 | SEO, partage social, contenus et analytics | Réseaux officiels, politique de consentement |
| 5 | Recette, tests de sécurité et déploiement | Validation finale SoPAV |

## Livrable de préparation actuel
- Archive V2.22 conservée sans modification des fonctionnalités.
- Cahier de développement V3.0 ajouté.
- Architecture Firebase et collections proposées.
- Parcours client et critères de recette définis.
- Liste des informations à fournir pour ne pas inventer de données commerciales.

## Règle de sécurité
Ne pas déployer de nouvelles règles Firestore sur le projet de production avant tests dans Firebase Emulator Suite et sauvegarde des données.
