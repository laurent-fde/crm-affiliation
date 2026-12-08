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
Prérequis : Node 24+, pnpm, OrbStack (ou Docker) pour le Supabase local.

```bash
pnpm install
pnpm db:start                 # Supabase local : API :54321, Studio :54323, e-mails (Mailpit) :54324
cp .env.example .env.local    # puis y coller les clés affichées par : pnpm exec supabase status
pnpm dev                      # http://127.0.0.1:3000
```

## Tests et contrôles
```bash
pnpm test                     # tous les tests Vitest (unitaires + intégration ; Supabase local démarré)
pnpm test:unit                # unitaires seuls
pnpm test:integration         # intégration sur le Supabase local
pnpm vitest run <fichier>     # un seul fichier
pnpm e2e                      # Playwright (Chromium) ; la première fois : pnpm exec playwright install chromium
pnpm typecheck && pnpm lint && pnpm format:check
pnpm build
```

## Migrations de base
```bash
pnpm db:migration <nom>   # génère la migration depuis src/server/db/schema.ts (Drizzle)
pnpm db:migration:sql <nom>  # fichier SQL vide, pour une fonction, un trigger ou le temps réel
pnpm db:reset             # rejoue toutes les migrations + seed sur le Supabase local
pnpm db:types             # régénère les types TypeScript depuis le schéma
pnpm db:check             # aucune migration existante modifiée, aucune destructrice non approuvée, suivi Drizzle cohérent
pnpm db:types:check       # les types commités sont à jour
```
En production, les migrations ne passent que par la CI, au merge sur `main`.
