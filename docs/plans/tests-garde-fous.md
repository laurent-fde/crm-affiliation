---
validated: yes
track: chore
---
# Plan — Chore tests-garde-fous

Branch: `chore/tests-garde-fous`

## Goal
Tester les garde-fous existants du dépôt (hooks de l'agent, contrôle des migrations, branchement des hooks) et renforcer les deux tests existants, sans changer aucun comportement.

## Done when
- `tests/guards/` contient 3 fichiers de test Vitest, lancés par `pnpm test:unit` (include du projet `unit` étendu à `tests/**/*.test.ts`) :
  - `protect-env.test.ts` : au moins 6 cas qui passent (exit 0), dont Read de `.env.example`, Read d'un fichier source, `cp` du fichier d'env local vers `.worktrees/<id>/` ; au moins 8 cas bloqués (exit 2), dont Read et Grep du fichier d'env local, `cat`, `source`, `cp` enchaîné (`&&`, `;`), `cp` hors `.worktrees/`, `cp` avec `..`, `cp` avec substitution `$(…)` ; plus un cas qui lit `.claude/settings.json` et vérifie que le matcher `Read|Grep|Bash` appelle `protect-env.sh` et que le matcher `Edit|Write` appelle `protect-files.sh`.
  - `check-migrations.test.ts` : dans un dépôt git temporaire (`mkdtemp`, `git init`, commit de base), au moins 7 cas : `CREATE TABLE` passe ; `DROP TABLE`, `DROP COLUMN`, `TRUNCATE`, `DELETE FROM t;` refusés sans approbation ; `DROP TABLE` avec `-- approuvé: <nom> <AAAA-MM-JJ>` passe ; `DELETE … WHERE` passe ; `-- DROP TABLE` en commentaire seul passe ; migration déjà commitée puis modifiée refusée.
  - `protect-files.test.ts` : au moins 5 chemins bloqués (fichier d'env local, `pnpm-lock.yaml`, `.husky/…`, `supabase/migrations/meta/…`, `.claude/skills/…`) et au moins 2 autorisés (`src/x.ts`, `.env.example`).
- Chaque test lance le **vrai** script (`execFileSync("bash", [script], { input })`) et vérifie le code de sortie ; aucun ne réécrit la logique du script.
- `src/lib/supabase/admin.int.test.ts` appelle `createAdminClient()` (plus de client recréé à la main) ; `src/lib/env.test.ts` utilise un nom de variable distinctif et vérifie la mention de `.env.example` dans le message.
- **Neutralisation** prouvée et notée dans `docs/verif/tests-garde-fous.md` : pour chaque script, une règle retirée temporairement (ex. la garde `..` de protect-env, le `grep` d'approbation de check-migrations, un motif de protect-files, le hook retiré de `settings.json`) fait passer au moins un test au rouge ; puis remise en état (`git diff` vide sur les scripts et `settings.json`).
- Aucun fichier `.env*` n'est lu ; les cas de test ne passent que des chaînes au hook.
- Durée de `pnpm test:unit` notée avant et après (le surcoût doit rester de l'ordre de quelques secondes).

## Files
- `tests/guards/protect-env.test.ts`, `tests/guards/check-migrations.test.ts`, `tests/guards/protect-files.test.ts` (créés)
- `vitest.config.ts` (include du projet `unit`)
- `src/lib/env.test.ts`, `src/lib/supabase/admin.int.test.ts`
- `docs/plans/tests-garde-fous.md`
- Lus seulement, jamais modifiés au final : `.claude/hooks/protect-env.sh`, `.claude/hooks/protect-files.sh`, `scripts/check-migrations.sh`, `.claude/settings.json`, `src/lib/env.ts`, `src/lib/supabase/admin.ts`.

## Escalation check
- Code produit qui change un comportement : non (tests et configuration de test seulement).
- Migration de schéma : non (les migrations des tests vivent dans un dépôt temporaire).
- Autorisation : non. Contrat d'API : non. Règle métier : non.
- Dépendance ajoutée : non (Vitest et Node seuls ; bats n'est pas installé et ne sera pas ajouté).

## Verification
- `pnpm vitest run tests/guards` puis `pnpm test:unit` (une fois chacun, à la fin).
- `pnpm test:integration` une fois, Supabase local démarré (pour `admin.int.test.ts`), sinon le pre-push le fera.
- `pnpm lint`, `pnpm typecheck` et `pnpm format:check` par le pre-commit.
- Neutralisation comme décrit dans « Done when ».

## Tasks (ordered)
1. [x] Étendre l'include du projet `unit` à `tests/**/*.test.ts`.
2. [x] Écrire `tests/guards/protect-env.test.ts` (avec le cas `settings.json`).
3. [x] Écrire `tests/guards/check-migrations.test.ts`.
4. [x] Écrire `tests/guards/protect-files.test.ts`.
5. [x] Renforcer `src/lib/env.test.ts` et `src/lib/supabase/admin.int.test.ts`.
6. [x] Neutralisation de chaque garde-fou, remise en état, puis vérification.
