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
Cadrage terminé, architecture et fondation vérifiées, aucune story construite.
- 25 stories, dont 11 de complexité 4 · lot initial de 12 stories
- Déploiement défini, avec des points ouverts à régler avant le premier ship (voir docs/deployment.md)
- Prochaine étape : design system (`/ztp-design-system`), puis la story s01

## Documents
| Document | Contenu |
|---|---|
| [docs/prd.md](docs/prd.md) | Le produit : problème, périmètre, contraintes, critères de succès |
| [docs/stories.md](docs/stories.md) | Les 25 user stories, critères d'acceptation et dépendances |
| [docs/reviews/stories.md](docs/reviews/stories.md) | La relecture du découpage (`Stories ready: yes`) |
| [docs/chiffrage.md](docs/chiffrage.md) | Le chiffrage en jours-homme, sans IA et avec IA |
| [docs/lots.md](docs/lots.md) | Le lot initial et les lots suivants |
| [docs/devis.md](docs/devis.md) | Le devis (facultatif) |
| [docs/choix.md](docs/choix.md) | Les choix d'architecture et d'e-mails, en bref |
| [docs/architecture.md](docs/architecture.md) | Stack, structure, modèle de données, intégrations |
| [docs/decisions/](docs/decisions/) | Les ADR : une décision structurante par fichier |
| [docs/foundation.md](docs/foundation.md) | La vérification de la fondation (commandes et codes de sortie) |
| [docs/deployment.md](docs/deployment.md) | Production, déclencheur, smoke test, rollback, points ouverts |

## Méthode
Construit avec la méthode Zero to Prod (programme Ultra) : chaque story passe par
recherche, plan validé, implémentation, revue et mise en production.
`AGENTS.md` contient les règles du dépôt, `AGENTS.local.md` les réglages du projet.

## Stack
Next.js 16 + TypeScript, Supabase (Postgres, Auth, RLS, Realtime), Tailwind 4, Vitest, Playwright.
Déployé en Docker sur un VPS Hostinger, par GitHub Actions. Choix et raisons : [docs/choix.md](docs/choix.md).

## Installer et démarrer
Prérequis : Node 24+, pnpm. La base est le projet Supabase Cloud : rien à installer pour elle.

```bash
pnpm install
cp .env.example .env.local    # puis y coller l'URL et les clés du projet Supabase Cloud
pnpm dev                      # http://127.0.0.1:3000
```
**Attention** : `pnpm dev` lit et écrit dans la base de production ([ADR 014](docs/decisions/014-supabase-distant-seul.md)).

## Tests et contrôles
```bash
pnpm test                     # tests unitaires (comme pnpm test:unit)
pnpm vitest run <fichier>     # un seul fichier
pnpm typecheck && pnpm lint && pnpm format:check
pnpm build
```
Les tests d'intégration (`pnpm test:integration`) et l'E2E (`pnpm e2e`) écrivent en base : ils ne tournent que dans GitHub Actions (`.github/workflows/ci.yml`), à chaque PR, sur un Supabase temporaire. Sur le poste, ils refusent de démarrer.

## Migrations de base
```bash
pnpm db:migration <nom>   # génère la migration depuis src/server/db/schema.ts (Drizzle)
pnpm db:migration:sql <nom>  # fichier SQL vide, pour une fonction, un trigger ou le temps réel
pnpm db:check             # aucune migration existante modifiée, aucune destructrice non approuvée, suivi Drizzle cohérent
```
La CI rejoue les migrations sur un Supabase temporaire et vérifie les types commités (`pnpm db:types:check`). S'ils diffèrent, elle publie les bons dans l'artefact `database-types`, à commiter.

En production, les migrations ne passent que par la CI, au merge sur `main`.
