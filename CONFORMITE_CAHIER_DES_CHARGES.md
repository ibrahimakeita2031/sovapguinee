# Conformité au cahier des charges — SoPAV GUINÉE (V2.18)

Comparaison du site avec le « Cahier des charges pour la conception et la réalisation du site web vitrine de SoPAV GUINEE ». Légende : ✅ conforme · 🟡 conforme, contenu ou information à fournir par SoPAV · ⏳ dépend du prestataire / de SoPAV (hors code).

## V. Rubriques
| Rubrique demandée | État | Où |
|---|---|---|
| Accueil | ✅ | `#accueil` |
| À propos de SoPAV GUINEE | ✅ | `#apropos` |
| Vision, mission et valeurs | 🟡 ajoutée en V2.18, textes à valider | `#vision` |
| Domaines d’activités | ✅ (liste à valider) | `#activites` |
| Produits agricoles | ✅ | `#produits` |
| Services | ✅ | `#services` |
| Partenaires | ✅ liste administrable (logos, liens) ; à alimenter | `#partenaires` |
| Actualités et publications | ✅ administrable | `#actualites` |
| Conseils aux agriculteurs (vidéo) | ✅ vidéos YouTube administrables | `#conseils` |
| Contact et localisation | ✅ formulaire + zones N’Zérékoré / Guéckédou + liens cartes | `#contact`, `#localisation` |

## VI. Fonctionnalités
| Fonctionnalité | État | Détail |
|---|---|---|
| Formulaire de contact | ✅ | Firestore `contactRequests` |
| Intégration de WhatsApp | 🟡 | Bouton prêt ; s’affiche dès que `whatsapp` est renseigné dans `js/site-config.js` |
| Newsletter | ✅ | Inscription avec consentement → `newsletterSubscribers` ; liste + export CSV dans l’administration |
| Demande de devis en ligne | ✅ | Objet « Demande de devis » : produit, quantité, localité, téléphone ; préremplie depuis chaque produit |
| Fiches techniques des produits | ✅ | Lien « fiche technique » par produit + rubrique « Documents » |
| Espace client (témoignages) | ✅ | Section `#temoignages`, administrable ; aucun témoignage inventé |
| Téléchargement de documents | ✅ | Type « Document » (PDF dans `documents/` ou URL) |
| Réseaux sociaux | 🟡 | Liens réels dès que les URL officielles sont saisies dans `site-config.js` |
| Gestion des actualités | ✅ | Administration |

## VIII. Langues et supports
- Français (principal) et anglais : la bascule FR/EN couvre désormais **tout** le contenu (menus, catalogue, galerie, vidéos, formulaires, messages d’état, titre et description de la page). Auparavant seule une partie était traduite.
- Ordinateurs, tablettes, mobiles : ✅ (aucune régression constatée à 390 px).

## IX–XIII. Hébergement, SEO, sécurité, livrables
| Point | État |
|---|---|
| Nom de domaine `www.sopavguinee.com` | ✅ référencé (canonical, Open Graph, sitemap, robots) ; ⏳ configuration DNS au moment du déploiement |
| SEO de base | ✅ meta, Open Graph, JSON-LD Organisation, `robots.txt`, `sitemap.xml` |
| Certificat SSL | ⏳ fourni automatiquement par Vercel / Firebase Hosting ; en-têtes de sécurité ajoutés (HSTS, nosniff, etc.) |
| Administration autonome par SoPAV | ✅ |
| Documentation technique | ✅ `README.md` + ce fichier |
| Formation, sauvegardes, maintenance, e-mails pro | ⏳ prestations, à fixer par convention |
| Mise en ligne avril 2027 | ⏳ planning |

## Informations à fournir par SoPAV (non inventées dans le site)
1. Dénomination sociale, forme juridique, adresse du siège, responsable du projet, historique et date de création.
2. Téléphone, numéro WhatsApp, URL Facebook / YouTube / LinkedIn → `js/site-config.js`.
3. Validation des textes Vision / Mission / Valeurs et de la liste des domaines d’intervention (les cases du cahier des charges n’étaient pas lisibles).
4. Liste des partenaires, fiches techniques, présentation, documents administratifs.
5. Produits réellement proposés (variétés, prix, disponibilités) ; vidéos officielles.
6. Politique de confidentialité à compléter (responsable du traitement, durée de conservation).

## Remarques sur le cahier des charges
- « Liste des partenaires » apparaît deux fois à la rubrique X.
- « Nombre d’adresses e-mail », budget, date de démarrage : dépendent du concepteur.
