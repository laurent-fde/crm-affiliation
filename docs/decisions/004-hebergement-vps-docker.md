# ADR 004 — Hébergement : conteneur Docker sur le VPS Hostinger, déployé par GitHub Actions

- Status: accepted
- Date: 2026-12-08
- Scope: framing

## Context
Laurent dispose déjà d'un VPS Hostinger. Budget max 100 €/mois. Les webhooks entrants exigent une URL publique en HTTPS stable.

## Decision
L'application Next.js est construite en mode `standalone` dans une image Docker, publiée sur GitHub Container Registry, puis lancée sur le VPS derrière Caddy (HTTPS automatique). Le déploiement est déclenché par GitHub Actions à chaque merge sur `main`. Les secrets de production vivent dans un fichier d'environnement sur le VPS et dans les secrets GitHub, jamais dans le dépôt.

## Considered options
- Vercel — rejeté : un coût en plus alors qu'un VPS est déjà payé ; les tâches de fond longues (imports, synchronisations) s'y prêtent mal.
- Build et `pnpm start` directement sur le VPS (pm2) — rejeté : un déploiement moins reproductible et un rollback moins net qu'avec une image versionnée.

## Consequences
Rollback = relancer l'image précédente (tag par commit). Le VPS doit avoir Docker et Caddy (voir les points ouverts dans docs/deployment.md). Le worker de tâches de fond (s23, s19, s25) pourra tourner comme un second conteneur de la même image.
