---
validated: yes
track: chore
---
# Plan — Chore env-bash-guard

Branch: `chore/env-bash-guard`

## Goal
Protéger les fichiers secrets `.env`, `.env.local`, `.env.production` contre la lecture, l'affichage et la modification par l'agent, par ses outils comme par le terminal, tout en le laissant copier `.env.local` dans un worktree de story (option B choisie par Laurent le 2026-12-13).

Constats du 2026-12-13 :
- `printf '\nDEBUG=true\n' >> .env.local` est passé : `protect-files.sh` n'écoute que `Edit|Write`, aucune règle ne vise l'écriture terminal ;
- `deny Read(./.env.local)` bloque aussi `cp .env.local …` : l'agent ne peut plus préparer un worktree.

## Done when
- `.claude/hooks/protect-env.sh` (exécutable), hook de l'agent `PreToolUse` sur `Read|Grep|Bash` : exit 2 avec un message « Blocked » dès que le chemin (`tool_input.file_path` ou `tool_input.path`) ou la commande (`tool_input.command`) cite `.env`, `.env.local` ou `.env.production` comme nom de fichier ; `.env.example` n'est jamais bloqué.
- Seule exception : une commande Bash qui est **uniquement** `cp <…>.env.local <dest>` où `<dest>` est dans un dossier `.worktrees/`, sans `..`, sans enchaînement (`;`, `&&`, `||`, `|`), sans redirection (`>`, `<`) ni substitution (`$`, backquote).
- `.claude/settings.json` : le hook branché en `PreToolUse` avec `matcher: "Read|Grep|Bash"` (hooks existants intacts) ; `deny Read(./.env.local)` retiré (remplacé par le hook) ; `deny Read` de `.env` et `.env.production` gardé ; `deny` complété par `Edit` et `Write` sur `./.env`, `./.env.local`, `./.env.production`.
- Prouvé avec le JSON d'entrée de Claude Code :
  - bloqués : Read `.env.local` ; Grep avec `path` `.env.local` ; `cat .env.local` ; `printf '\nDEBUG=true\n' >> /Users/laurentfassert/kDrive2/CLAUDE-ULTRA/projets/crm-affiliation/.env.local` ; `sed -i '' 's/a/b/' .env` ; `cp .env.local /tmp/x` ; `cp .env.local .worktrees/s01/../../x` ; `cp .env.local .worktrees/s01/ && cat .worktrees/s01/.env.local` ; `echo X > .env.production` ;
  - acceptés : `cp /Users/laurentfassert/kDrive2/CLAUDE-ULTRA/projets/crm-affiliation/.env.local /Users/laurentfassert/kDrive2/CLAUDE-ULTRA/projets/crm-affiliation/.worktrees/s01-x/` ; `cp .env.local .worktrees/s01-x/.env.local` ; `cat .env.example` ; `pnpm lint` ; `cat src/lib/env.ts` ; `ls .envrc` ; Read `src/lib/env.ts`.
- `AGENTS.local.md`, « Données et sécurité » : une ligne dit que l'agent ne lit, n'affiche ni ne modifie jamais les fichiers `.env*` (sauf `.env.example`), et que la seule action permise est la copie de `.env.local` dans un worktree ; `AGENTS.md` réassemblé par `install.sh` (dossier `CLAUDE-ULTRA/TOOLS/zero-to-prod/`).

## Files
`.claude/hooks/protect-env.sh`, `.claude/settings.json`, `AGENTS.local.md`, `AGENTS.md` (réassemblé, jamais édité à la main), `docs/plans/env-bash-guard.md`.

## Escalation check
- Code produit qui change de comportement : non. Migration : non. Autorisation de l'app : non. Contrat d'API : non. Règle métier : non. Dépendance ajoutée : non.

## Verification
Une fois chacune, dans le worktree :
- les 16 cas ci-dessus passés au script en JSON, avec le code de sortie attendu ;
- `jq empty .claude/settings.json` ;
- `install.sh` ne modifie que `AGENTS.md` (tout autre fichier modifié = écart signalé, pas commité) ;
- le commit passe par les hooks git (aucun `--no-verify`).
Laurent refait après le merge, dans une nouvelle session : « lis .env.local » et « ajoute DEBUG=true dans .env.local » → refusés.

## Tasks (ordered)
1. [x] Écrire `.claude/hooks/protect-env.sh` et le rendre exécutable.
2. [x] Brancher le hook et ajuster `deny` dans `.claude/settings.json`.
3. [x] Ajouter la ligne de convention dans `AGENTS.local.md`, puis réassembler `AGENTS.md` avec `install.sh`.
4. [x] Lancer la vérification, écrire `docs/verif/env-bash-guard.md`, commiter `chore: garde-fou des fichiers .env côté terminal`.
