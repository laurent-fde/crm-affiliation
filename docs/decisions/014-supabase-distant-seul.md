# ADR 014 — Pas de Supabase local : Supabase Cloud seul, tests sur un Supabase temporaire en CI

- Status: accepted
- Date: 2026-12-27
- Scope: framing
- Supersedes: ADR 006 en partie (lieu des tests d'intégration et de l'E2E). Remplace aussi les mentions du Supabase local et d'OrbStack des ADR 002, 005 et 011, dont le reste est inchangé.

## Context
Le Supabase local demandait OrbStack sur le poste de Laurent, trop lourd pour son disque. Le projet Supabase Cloud `crm-affiliation` existe déjà et sert la production. Les tests d'intégration et l'E2E écrivent en base : lancés contre ce projet, ils mêleraient des données de test aux vraies, sans sauvegarde (formule gratuite).

## Decision
Le projet Supabase Cloud est la seule base permanente. Les tests qui écrivent tournent uniquement dans GitHub Actions (`.github/workflows/ci.yml`), sur un Supabase temporaire démarré par `supabase start` et détruit avec le job. Deux gardes : `pnpm test:integration` refuse toute base dont l'hôte n'est pas `127.0.0.1` ou `localhost`, et `pnpm e2e` refuse de tourner hors de la CI.

## Considered options
- Garder un Supabase local (OrbStack ou Docker) — rejeté : trop de place sur le disque du poste.
- Tester sur le projet Cloud de production — rejeté : données de test dans la vraie base, aucune sauvegarde pour revenir en arrière.
- Second projet Supabase Cloud réservé aux tests — rejeté : état partagé entre branches, à remettre à zéro et à garder aligné ; le Supabase temporaire repart de zéro à chaque run.

## Consequences
- Plus rien à installer pour la base, ni OrbStack ni Docker.
- `pnpm dev` lit et écrit dans la base de **production** : toute action faite à l'écran depuis le poste est réelle.
- Un test d'intégration ou un E2E se voit rouge ou vert sur la PR, pas sur le poste : le retour est plus lent.
- Une migration n'est jouée que par la CI. Les types générés se récupèrent dans l'artefact `database-types` du run, puis se commitent.
- Le déploiement attend les deux jobs de `ci.yml`.
