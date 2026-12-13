---
validated: yes
track: chore
---
# Plan — Chore ag08-garde-fous

Branch: `chore/ag08-garde-fous`

## Goal
Poser les garde-fous des couches 1 à 3 de la leçon Ultra AG-08 (configs de Mike adaptées au projet), et relire les couches 4 et 5. Sources : `/Users/laurentfassert/.claude/jobs/3aec2c7c/tmp/ag08/08-configs.md` et `08-prompt.md`.

## Done when
- Hook git `pre-commit` : `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm test:unit`, `bash scripts/check-migrations.sh`, `gitleaks` sur les fichiers indexés ; toutes se terminent (aucun mode watch).
- Hook git `commit-msg` : commitlint (`@commitlint/config-conventional`) refuse « wip » et accepte « chore: x ».
- Hook git `pre-push` : `pnpm build`, `pnpm test:integration`, et refus du push si la branche courante est `main` (confirmé par Laurent le 2026-12-13).
- ESLint refuse, dans `src/app/**`, tout import de `@/server/repositories*`, `@/lib/supabase*`, `@/server/db*` (exception : `@/lib/supabase/admin` dans `src/app/api/webhooks/**`).
- `.claude/settings.json` (projet) : `allow` = `pnpm lint`, `typecheck`, `format:check`, `test`, `test:unit`, `test:integration`, `build` ; `deny` = `rm -rf`, `git push` vers `main` et `--force`, `Read` de `.env`, `.env.local`, `.env.production`, `drizzle-kit push|migrate`, `supabase db push`, `Edit`/`Write` de `supabase/migrations/meta/**`.
- Hook de l'agent `PreToolUse` `Edit|Write` → `.claude/hooks/protect-files.sh` (exécutable) : bloque `.env`, `.env.local`, `.env.production`, `pnpm-lock.yaml`, `.git/`, `.husky/`, `supabase/migrations/meta/`, `.claude/agents/`, `.claude/commands/`, `.claude/skills/` ; laisse passer `.env.example`.
- Hook de l'agent `PostToolUse` `Edit|Write` → `pnpm exec prettier --write --ignore-unknown <fichier>`.
- `.worktrees/` ajouté au `.gitignore`.
- Chaque point ci-dessus prouvé par une commande non destructive (voir Verification). Les refus « en vrai » de la grille de Mike sont lancés par Laurent lui-même.

## Files
`package.json`, `pnpm-lock.yaml` (via `pnpm add -D` seulement), `.husky/pre-commit`, `.husky/commit-msg`, `.husky/pre-push`, `commitlint.config.mjs`, `eslint.config.mjs`, `.claude/settings.json`, `.claude/hooks/protect-files.sh`, `.gitignore`, `docs/plans/ag08-garde-fous.md`.

## Escalation check
- Code produit qui change de comportement : non (configuration d'outillage seulement).
- Migration de schéma : non. Autorisation : non. Contrat d'API : non. Règle métier : non.
- Dépendance d'exécution ajoutée : non — `husky`, `@commitlint/cli`, `@commitlint/config-conventional` en `devDependencies`.

## Prérequis humain
`brew install gitleaks` avant l'exécution : sans scanner, le `pre-commit` bloque tous les commits (voulu, d'après la leçon), y compris celui de cette chore.

## Verification
Une fois chacune, dans le worktree :
- chaque commande des hooks git lancée seule (exit 0) ;
- `echo "wip" | pnpm exec commitlint` → refus ; `echo "chore: x" | pnpm exec commitlint` → OK ;
- ESLint sur un fichier jetable `src/app/__guard.tsx` qui importe `@/lib/supabase/server` → erreur, puis fichier supprimé ;
- `protect-files.sh` alimenté en JSON : `.env` et `.claude/agents/x.md` → exit 2 « Blocked » ; `.env.example` et `src/app/page.tsx` → exit 0 ;
- `.claude/settings.json` est un JSON valide ;
- le commit de la chore passe par les hooks git (aucun `--no-verify`).
Pas de suite E2E : rien de ce qui change n'est rendu à l'écran.

## Tasks (ordered)
1. [x] `pnpm add -D husky @commitlint/cli @commitlint/config-conventional`, puis `pnpm exec husky init`.
2. [x] Écrire `.husky/pre-commit`, `.husky/commit-msg`, `.husky/pre-push` et `commitlint.config.mjs`.
3. [x] Ajouter le lint d'imports à `eslint.config.mjs`.
4. [x] Écrire `.claude/hooks/protect-files.sh` (`chmod +x`) et `.claude/settings.json` (permissions + hooks de l'agent).
5. [x] Ajouter `.worktrees/` au `.gitignore`.
6. [x] Lancer la vérification ci-dessus, écrire `docs/verif/ag08-garde-fous.md`, commiter `chore: garde-fous AG-08 (hooks git, permissions, hooks de l'agent)`.
