#!/usr/bin/env bash
# Smoke test de production : la page d'accueil répond en HTTPS et affiche le produit.
# Usage : scripts/smoke.sh https://crm.example.com
set -euo pipefail
url="${1:?Usage: scripts/smoke.sh <url de prod>}"
body="$(curl -fsS --max-time 15 "$url/")"
grep -q "crm-affiliation" <<<"$body" || { echo "KO : la page ne contient pas crm-affiliation" >&2; exit 1; }
echo "OK : $url répond"
