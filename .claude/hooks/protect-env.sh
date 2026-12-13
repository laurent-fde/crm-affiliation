#!/bin/bash
# protect-env.sh · garde-fou des fichiers secrets : hook de l'agent (PreToolUse sur Read|Grep|Bash).
# Bloque toute lecture, tout affichage, toute modification de .env, .env.local, .env.production,
# par les outils de l'agent comme par le terminal. .env.example reste libre.
# Seule exception : `cp <…>.env.local <dest>` avec <dest> dans un dossier .worktrees/,
# sans `..`, sans enchaînement, redirection ni substitution (préparation d'un worktree de story).
# Lit le JSON de l'outil sur stdin ; exit 2 = appel refusé, le message va à l'agent.
# Demande jq.

INPUT=$(cat)
TOOL_NAME=$(printf '%s' "$INPUT" | jq -r '.tool_name // empty')

# Noms protégés, comparés au nom de fichier entier (.env.example, .envrc, env.ts passent).
PROTECTED_NAMES=(".env" ".env.local" ".env.production")

is_protected_name() {
  local name
  for name in "${PROTECTED_NAMES[@]}"; do
    [[ "$1" == "$name" ]] && return 0
  done
  return 1
}

check_path() {
  local path="$1"
  path="${path//\\//}"
  path="${path%/}"
  [ -z "$path" ] && return 0
  if is_protected_name "${path##*/}"; then
    echo "Blocked: $1 is a protected secrets file (.env, .env.local, .env.production)" >&2
    exit 2
  fi
}

# Une commande cite un fichier protégé quand .env, .env.local ou .env.production y apparaît
# comme nom entier : ni précédé ni suivi d'un caractère de nom de fichier.
CITE_RE="(^|[^A-Za-z0-9._-])\.env(\.local|\.production)?($|[^A-Za-z0-9._-])"

# Seule exception : cp <src>.env.local <dest dans .worktrees/>, rien d'autre.
is_allowed_copy() {
  local cmd="$1"
  # Une seule ligne, aucun enchaînement, redirection, substitution ni remontée.
  [[ "$cmd" == *$'\n'* ]] && return 1
  local forbidden='[;&|<>$`]'
  [[ "$cmd" =~ $forbidden ]] && return 1
  [[ "$cmd" == *..* ]] && return 1
  # Exactement trois mots : cp, la source, la destination.
  local -a words
  read -r -a words <<< "$cmd"
  [ "${#words[@]}" -eq 3 ] || return 1
  [ "${words[0]}" == "cp" ] || return 1
  local src="${words[1]}" dest="${words[2]}"
  [[ "${src##*/}" == ".env.local" ]] || return 1
  # La destination est dans un dossier .worktrees/<quelque chose>.
  [[ "$dest" =~ (^|/)\.worktrees/[^/]+ ]] || return 1
  return 0
}

case "$TOOL_NAME" in
  Read)
    check_path "$(printf '%s' "$INPUT" | jq -r '.tool_input.file_path // empty')"
    ;;
  Grep)
    check_path "$(printf '%s' "$INPUT" | jq -r '.tool_input.path // empty')"
    ;;
  Bash)
    COMMAND=$(printf '%s' "$INPUT" | jq -r '.tool_input.command // empty')
    if [[ "$COMMAND" =~ $CITE_RE ]]; then
      if is_allowed_copy "$COMMAND"; then
        exit 0
      fi
      echo "Blocked: the command cites a protected secrets file (.env, .env.local, .env.production); only 'cp <…>.env.local <.worktrees/…>' is allowed" >&2
      exit 2
    fi
    ;;
esac

exit 0
