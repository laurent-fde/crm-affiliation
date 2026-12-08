# ADR 003 — Accès aux données : client Supabase typé et migrations SQL, sans ORM

- Status: superseded by ADR 011
- Date: 2026-12-08
- Scope: framing

## Context
Le cloisonnement repose sur le RLS (ADR 002). Toute requête doit donc passer avec l'identité de l'utilisateur connecté pour que les politiques s'appliquent.

## Decision
Accès via `@supabase/supabase-js` / `@supabase/ssr`, avec les types générés par `supabase gen types`. Schéma, politiques RLS et fonctions SQL versionnés en migrations SQL dans `supabase/migrations/`, créées avec le CLI Supabase. Tout accès à la base est isolé dans `src/server/repositories/`.

## Considered options
- Drizzle ORM ou Prisma en connexion directe Postgres — rejeté : la connexion directe contourne le RLS, il faudrait refaire le cloisonnement dans le code.

## Consequences
Le RLS s'applique à chaque lecture et écriture faite avec le client utilisateur. Les migrations sont du SQL relu tel quel. Les types doivent être régénérés après chaque migration (`pnpm db:types`).
