---
validated: yes
track: chore
---

# Plan — Chore supabase-distant

Branch: `chore/supabase-distant`

## Goal

Ne plus avoir de Supabase local sur le poste (OrbStack supprimé) : le projet Supabase Cloud `crm-affiliation` est la seule base permanente ; les tests qui écrivent tournent dans GitHub Actions sur un Supabase temporaire. Validé par Laurent le 2026-12-27. Absorbe le plan non exécuté `ci-modele`.

## Done when

- `package.json` : `db:start`, `db:stop`, `db:reset` et `db:types` n'existent plus ; `test` ne lance que les unitaires ; `db:types:check` génère les types depuis le Supabase temporaire et échoue si le fichier commité diffère (utilisable en CI seulement).
- `pnpm test:integration` refuse de démarrer si `NEXT_PUBLIC_SUPABASE_URL` n'est pas un hôte local (`127.0.0.1` ou `localhost`) : la production ne peut pas recevoir de données de test. Refus vérifié par une URL distante factice.
- `pnpm e2e` refuse de tourner hors CI, avec un message en français : `pnpm dev` parle désormais à la production.
- `.github/workflows/ci.yml`, déclenché sur `pull_request` vers `main` et par `workflow_call`, valeurs du projet en tête, aucun nom métier :
  - job `verifier` : lint, typecheck, format, tests unitaires, garde-fou des migrations contre la base de la PR (`HEAD~1` sur un push) ;
  - job `integration` : `supabase start` (services inutiles exclus), les 3 variables exportées depuis `supabase status` sans afficher la clé secrète, `test:integration`, `db:types:check` (le fichier généré est publié en artefact `database-types`, même en cas d'écart), puis E2E Chromium.
- `deploy.yml` appelle `ci.yml` et le job `deploy` en dépend ; les étapes de déploiement sont inchangées.
- `.husky/pre-push` : refus de `main` et `pnpm build` seulement.
- Aucune doc active ne demande OrbStack, Docker sur le poste ou `pnpm db:start|stop|reset|types`. Les plans passés, `docs/foundation.md` et la trace datée ST-04 restent l'historique ; la trace ST-04 porte une note.
- ADR 014 créé ; ADR 002, 006 et 011 non réécrits (immuables), seul le statut du 006 signale son remplacement partiel.
- Sur la PR, les deux jobs de `ci` sont verts.

## Files

`package.json`, `vitest.config.ts`, `playwright.config.ts`, `drizzle.config.ts` (commentaires), `src/test/` (garde d'intégration), `src/lib/supabase/admin.int.test.ts`, `src/server/db/schema.ts` (commentaire), `supabase/seed.sql` (commentaire), `.env.example`, `.gitignore` (commentaire), `.husky/pre-push`, `.github/workflows/{ci,deploy}.yml`, `README.md`, `AGENTS.local.md`, `AGENTS.md` (réassemblé), `.claude/RULES-INDEX.md`, `.claude/rules/{03-donnees,tests}/`, `docs/{architecture,choix,deployment,stories,tests-candidats}.md`, `docs/decisions/{006,014}-*.md`, ce plan.

## Escalation check

- Code produit qui change un comportement : non (outillage, tests, commentaires).
- Migration de schéma, autorisation, contrat d'API, règle métier : non.
- Dépendance d'exécution ajoutée ou mise à jour : non.

## Verification

- Une fois : `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm test:unit`, `bash scripts/check-migrations.sh`.
- Une fois : refus de `test:integration` avec une URL distante factice ; refus de `e2e` hors CI.
- Syntaxe YAML des workflows ; diff des étapes de déploiement.
- Recherche finale des mentions du Supabase local dans les docs actives.
- L'intégration, les types et l'E2E se vérifient sur la PR. `deploy.yml` ne se vérifie qu'au merge.

## Règles de travail

- Les fichiers `.env*` (sauf `.env.example`) ne sont ni lus ni modifiés. Aucune commande ne vise la base distante.
- `AGENTS.md` n'est pas édité à la main : reporter dans son bloc assemblé exactement les changements d'`AGENTS.local.md`, seulement si `install.sh` n'est pas disponible.
- Réglages : `Sandbox reset: —`, `Sandbox schema: —`, `E2E stage: ci`.
- Pas de commit avant la fin des vérifications ; un seul commit, en français, type `chore`.

## Tasks (ordered)

1. [ ] Scripts, gardes de tests, hook pre-push, commentaires de configuration. Reste : `.husky/pre-push` (dossier protégé contre les agents, ligne `pnpm test:integration` à retirer par Laurent).
2. [x] `ci.yml`, puis branchement de `deploy.yml`.
3. [x] ADR 014, réglages, rules, README et docs.
4. [x] Vérifications, puis commit.
