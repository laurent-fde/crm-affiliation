#!/bin/bash
# protect-files.sh · garde-fous AG-08, couche 3 : hook de l'agent (PreToolUse sur Edit|Write).
# Repris de l'exemple de la doc Claude Code (hooks-guide), liste adaptée au projet.
# Lit le JSON de l'outil sur stdin ; exit 2 = écriture refusée, le message va à l'agent.
# Demande jq.

INPUT=$(cat)
FILE_PATH=$(printf '%s' "$INPUT" | jq -r '.tool_input.file_path // empty')

# Séparateurs Windows normalisés, pour que les motifs correspondent
FILE_PATH="${FILE_PATH//\\//}"
[ -z "$FILE_PATH" ] && exit 0

BASENAME="${FILE_PATH##*/}"

# Fichiers protégés par leur nom exact (.env.example reste modifiable).
PROTECTED_NAMES=(".env" ".env.local" ".env.production" "pnpm-lock.yaml")
for name in "${PROTECTED_NAMES[@]}"; do
  if [[ "$BASENAME" == "$name" ]]; then
    echo "Blocked: $FILE_PATH is a protected file ('$name')" >&2
    exit 2
  fi
done

# Dossiers protégés, où qu'ils soient dans le chemin.
PROTECTED_DIRS=(".git/" ".husky/" "supabase/migrations/meta/" ".claude/agents/" ".claude/commands/" ".claude/skills/")
for dir in "${PROTECTED_DIRS[@]}"; do
  if [[ "/$FILE_PATH" == *"/$dir"* ]]; then
    echo "Blocked: $FILE_PATH is inside protected directory '$dir'" >&2
    exit 2
  fi
done

exit 0
