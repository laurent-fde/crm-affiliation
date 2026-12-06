# CRM Affiliation

Outil central pour une activité d'affiliation : importer des emails par CSV, vérifier
qu'ils existent, les classer par domaine, par statut et par tag, les envoyer dans des
campagnes Smartlead et suivre leur usage. Chaque domaine d'affiliation est un espace
isolé, délégué à son admin.

## Rôles
- **Admin central** : voit et gère tous les domaines, configure Smartlead.
- **Admin de domaine** : gère son domaine, invite et désactive ses users, importe et envoie.
- **User de domaine** : travaille dans son domaine uniquement.

## État du projet
Cadrage terminé, construction pas encore commencée.
- 25 stories, dont 11 de complexité 4 · lot initial de 12 stories
- Prochaine étape : architecture et fondation (`/ztp-architect`)

## Documents
| Document | Contenu |
|---|---|
| [docs/prd.md](docs/prd.md) | Le produit : problème, périmètre, contraintes, critères de succès |
| [docs/stories.md](docs/stories.md) | Les 25 user stories, critères d'acceptation et dépendances |
| [docs/reviews/stories.md](docs/reviews/stories.md) | La relecture du découpage (`Stories ready: yes`) |
| [docs/chiffrage.md](docs/chiffrage.md) | Le chiffrage en jours-homme, sans IA et avec IA |
| [docs/lots.md](docs/lots.md) | Le lot initial et les lots suivants |
| [docs/devis.md](docs/devis.md) | Le devis (facultatif) |

## Méthode
Construit avec la méthode Zero to Prod (programme Ultra) : chaque story passe par
recherche, plan validé, implémentation, revue et mise en production.
`AGENTS.md` contient les règles du dépôt, `AGENTS.local.md` les réglages du projet.

## Stack
À définir à l'étape d'architecture (préférence : Supabase), hébergement sur un VPS Hostinger.
