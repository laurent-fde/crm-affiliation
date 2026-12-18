---
validated: yes
track: chore
---
# Plan — Chore socle-tests-trace

Branch: `chore/socle-tests-trace`

## Goal
Inscrire dans « Données de test » de `.claude/rules/tests/strategie.md` la trace de la leçon ST-04, relevée par Laurent le 18/12/2026.

## Done when
La section « Données de test » de `strategie.md` contient, en plus des 3 puces existantes (gardées) :
- la base de test : Supabase local (Postgres), base `127.0.0.1:54322`, API `127.0.0.1:54321`, jamais un hôte distant ;
- la réinitialisation : `pnpm db:reset` (migrations puis `supabase/seed.sql`) ;
- un bloc de trace avec, pour chaque commande, son code de sortie :
  - `pnpm vitest run src/lib/env.test.ts` (Test focused) : exit 0, 1 fichier ;
  - `pnpm test:unit` : exit 0, 37 passed ;
  - `pnpm test:integration` : exit 0, 1 passed ;
  - base arrêtée (`pnpm db:stop`) puis `pnpm test:integration` : exit 1, `fetch failed` ;
- l'état provisoire : l'intégration porte sur la fabrique `createAdminClient()` en attendant le premier repository (s02) ; le seed déterministe de deux domaines arrive avec s01, et « relancé deux fois, même état » sera vérifié à ce moment.
Rien d'autre ne change dans le fichier.

## Files
- `.claude/rules/tests/strategie.md` (section « Données de test » seulement)
- `docs/plans/socle-tests-trace.md`

## Escalation check
- Code produit qui change un comportement : non. Migration : non. Autorisation : non.
- Contrat d'API : non. Règle métier : non. Dépendance : non.

## Verification
- `git diff main -- .claude/rules/tests/strategie.md` : seules des lignes de la section « Données de test » changent.
- Les hooks pre-commit et pre-push tournent comme d'habitude.

## Tasks (ordered)
1. [x] Compléter la section « Données de test » de `strategie.md`.
