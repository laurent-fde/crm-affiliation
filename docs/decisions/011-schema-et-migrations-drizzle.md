# ADR 011 — Schéma et génération des migrations avec Drizzle, requêtes par le client Supabase

- Status: accepted
- Date: 2026-12-08
- Scope: framing
- Supersedes: ADR 003

## Context
L'ADR 003 écartait tout ORM pour garder le RLS sur chaque requête : le schéma vivait dans des migrations SQL écrites à la main par l'agent. Laurent ne maîtrise pas le SQL, et la formation Ultra (leçon AG-04) conseille un schéma en code avec des migrations générées par un outil. Un essai sur un projet jetable (2026-12-08, drizzle-orm 0.45, drizzle-kit 0.31, CLI Supabase 3.5) a vérifié : nommage des migrations compatible avec le CLI Supabase (`prefix: "supabase"`), application par `supabase db reset` et `supabase migration up`, RLS déclaré dans le schéma TypeScript et cloisonnement réel entre deux domaines, deuxième migration générée sans perte de données, `drizzle-kit check` vert.

## Decision
- **Schéma** : `src/server/db/schema.ts`, en Drizzle, seule source du schéma. Le RLS et les politiques y sont déclarés (`.enableRLS()`, `pgPolicy`, rôles Supabase de `drizzle-orm/supabase`).
- **Migrations** : générées par `drizzle-kit generate` dans `supabase/migrations/` (fichiers au format Supabase). Ce qui ne s'exprime pas dans le schéma (fonctions, triggers, publication temps réel) passe par `drizzle-kit generate --custom`, puis le SQL est écrit dans le fichier créé.
- **Application** : uniquement par le CLI Supabase (`supabase db reset` en local, `supabase db push` en CI). `drizzle-kit push` et `drizzle-kit migrate` sont interdits.
- **Requêtes** : toujours par le client Supabase (`@supabase/ssr`), typé par `supabase gen types` ; le RLS s'applique ainsi à chaque requête. Drizzle n'ouvre aucune connexion depuis l'application.

## Considered options
- Sans ORM, migrations SQL écrites à la main (ADR 003) — rejeté : l'agent écrit chaque migration à la main, et Laurent ne peut pas relire du SQL ; éloigné des exemples de la formation.
- Drizzle partout, requêtes comprises — rejeté : la connexion directe contourne le RLS par défaut ; le cloisonnement dépendrait de chaque requête bien écrite (contraire à l'ADR 010).
- Prisma — rejeté : pas de déclaration des politiques RLS dans le schéma, et un client généré de plus.

## Consequences
Le schéma se lit en TypeScript ; les migrations courantes sont générées par l'outil. Deux outils cohabitent : drizzle-kit génère, le CLI Supabase applique. Drizzle tient son suivi dans `supabase/migrations/meta/`, réécrit à chaque génération : le garde-fou des migrations ne contrôle que les fichiers `.sql`. Les conditions des politiques RLS restent des expressions SQL courtes, résumées en français dans chaque PR. Deux sources de types existent ; l'application n'utilise que celles du client Supabase.
