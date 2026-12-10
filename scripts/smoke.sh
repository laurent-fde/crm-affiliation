#!/usr/bin/env bash
# Smoke test de production : la page d'accueil répond en HTTPS et affiche le produit.
# Usage : scripts/smoke.sh https://crm.example.com
set -euo pipefail
url="${1:?Usage: scripts/smoke.sh <url de prod>}"
# L'app peut mettre quelques secondes à démarrer après le déploiement : jusqu'à 12 essais, 5 s d'écart.
for i in $(seq 1 12); do
  body="$(curl -fsS --max-time 15 "$url/" 2>/dev/null)" && break
  [ "$i" -eq 12 ] && { echo "KO : $url ne répond pas après 60 s" >&2; exit 1; }
  sleep 5
done
grep -q "crm-affiliation" <<<"$body" || { echo "KO : la page ne contient pas crm-affiliation" >&2; exit 1; }
echo "OK : $url répond"
