# Foundation — crm-affiliation

> Written by /ztp-architect. Every item is run, not read: the command, its exit code, and the
> date. An item that does not apply says `n/a` and why. On a new project, every applicable
> item is green before the phase ends.

Exécuté le 2026-12-08 sur une copie propre du dépôt (fichiers suivis et non ignorés uniquement, sans `node_modules`, `.next` ni `.env.local`), avec le Supabase local démarré (`pnpm db:start`, OrbStack).

| # | Check | Command | Result |
|---|---|---|---|
| 1 | Dependencies install and the project configures from a clean checkout | `pnpm install --frozen-lockfile`, puis `.env.local` rempli depuis `pnpm exec supabase status` | 0 |
| 2 | The example test runs and passes | `pnpm test` | 0 · 3 passed (2 unitaires, 1 intégration sur le Supabase local) |
| 3 | The type check passes | `pnpm typecheck` | 0 |
| 4 | The linter passes | `pnpm lint` (+ `pnpm format:check`) | 0 (+ 0) |
| 5 | The release build succeeds | `pnpm build` ; image : `docker build .` | 0 ; 0 |
| 6 | The product starts in its target environment | `pnpm e2e` (Playwright lance `pnpm dev`, Chromium) ; `docker run` de l'image puis `curl /` | 1 passed : le titre « crm-affiliation » s'affiche ; le conteneur sert la page |
| 7 | Secrets are ignored by version control; an example environment file documents every variable | — | yes : `.env*` ignoré sauf `.env.example`, qui documente les 3 variables lues par le code |
| 8 | "Project commands" in AGENTS.local.md match the repository — none invented | — | yes : chaque commande est un script de `package.json` ou `scripts/smoke.sh` ; `Deploy` et `Rollback` à `—` (déploiement automatique, rollback décrit dans docs/deployment.md) |
| 9 | "Project conventions" in AGENTS.local.md describe the real code, as rules | — | yes : 3 couches présentes dans `src/` ; services et repositories encore vides, leurs règles s'appliquent dès le premier fichier |
| 10 | "Project profile" in AGENTS.local.md is filled | — | yes : web app · browser · browser via playwright · playwright |
| 11 | Every structural choice has an ADR in docs/decisions/ | — | 001 Next.js + TS · 002 Supabase Cloud · 003 accès aux données sans ORM (remplacé par 011) · 004 VPS Docker + GitHub Actions · 005 Resend (remplacé) · 006 Vitest + Playwright · 007 SMTP Hostinger (remplacé) · 008 SMTP Infomaniak (remplacé) · 009 Resend · 010 autorisation (RLS + policies) · 011 schéma et migrations Drizzle, requêtes par le client Supabase |
| 12 | docs/deployment.md defines production, the trigger, the smoke test and the rollback | — | yes ; premier déploiement vert le 2026-12-10 ; reste 1 point ouvert (vérification Resend), qui bloque seulement s03 et s04 |
| 13 | Zone rules posed in .claude/rules/ | `install.sh --check` | ✅ matches the method · 2 zones : supabase, tests. services, repositories et app n'ont pas encore de code, donc pas d'ancre : pas de rule pour l'instant |

## Red items
Aucun.

Foundation status: verified
