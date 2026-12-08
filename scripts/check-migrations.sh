#!/usr/bin/env bash
# Garde-fou des migrations (docs/choix.md, « Migrations »).
# 1. Une migration .sql déjà présente sur la base de comparaison ne se modifie ni ne se supprime
#    (le dossier meta/ de Drizzle, réécrit à chaque génération, n'est pas concerné).
# 2. Une migration destructrice (DROP TABLE/COLUMN/SCHEMA, TRUNCATE, DELETE sans WHERE)
#    doit porter la ligne « -- approuvé: <nom> <AAAA-MM-JJ> », écrite par l'humain qui l'a relue.
# Usage : scripts/check-migrations.sh [base]   (base par défaut : origin/main, sinon HEAD~1)
set -euo pipefail
dir="supabase/migrations"
base="${1:-}"
if [ -z "$base" ]; then
  if git rev-parse --verify -q origin/main >/dev/null && [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then
    base="origin/main"
  else
    base="HEAD~1"
  fi
fi
fail=0

if git rev-parse --verify -q "$base" >/dev/null; then
  changed="$(git diff --name-status "$base" -- "$dir/*.sql" | awk '$1 != "A" {print}')"
  if [ -n "$changed" ]; then
    echo "KO : migration(s) existante(s) modifiée(s) ou supprimée(s) — écrire une NOUVELLE migration :" >&2
    echo "$changed" >&2
    fail=1
  fi
fi

shopt -s nullglob
for f in "$dir"/*.sql; do
  # Instructions sans les commentaires, une par ligne (découpage sur « ; »).
  stmts="$(grep -v -E '^[[:space:]]*--' "$f" | tr '\n' ' ' | tr ';' '\n')"
  destructive="$(grep -i -E 'drop[[:space:]]+(table|column|schema)|truncate' <<<"$stmts" || true)"
  unsafe_delete="$(grep -i -E 'delete[[:space:]]+from' <<<"$stmts" | grep -v -i -E '[[:space:]]where[[:space:]]' || true)"
  if [ -n "$destructive$unsafe_delete" ] \
     && ! grep -q -E '^--[[:space:]]*approuvé:[[:space:]]*[^[:space:]]+[[:space:]]+[0-9]{4}-[0-9]{2}-[0-9]{2}' "$f"; then
    echo "KO : $f est destructrice sans la ligne « -- approuvé: <nom> <AAAA-MM-JJ> »." >&2
    fail=1
  fi
done

[ "$fail" -eq 0 ] && echo "OK : migrations conformes."
exit "$fail"
