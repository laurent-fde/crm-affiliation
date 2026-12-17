---
paths:
  - "src/server/db/**"
  - "supabase/migrations/**"
---
# Schéma et migrations

- Une seule source du schéma : `src/server/db/schema.ts` (Drizzle).
- Le cloisonnement entre périmètres vit dans les politiques RLS de la base, jamais seulement dans le code. Toute table qui porte la colonne de cloisonnement (`<tenant>_id`) y appelle `.enableRLS()` et y déclare ses `pgPolicy`, dans la même migration que sa création.
- Une règle d'unicité ou d'intégrité est une contrainte SQL (exemple : unicité `(<tenant>_id, lower(email))`), jamais un contrôle dans le code ni dans `zod`.
- Une migration appliquée ne se modifie jamais : une correction est une nouvelle migration.
- Génère, n'écris pas : modifie le schéma puis `pnpm db:migration <nom>` ; ce que le schéma n'exprime pas (fonction, trigger, temps réel) passe par `pnpm db:migration:sql <nom>`, puis le SQL est écrit dans le fichier créé. Jamais de fichier de migration ni de `meta/` écrit ou modifié à la main.
- Jamais `drizzle-kit push` ni `drizzle-kit migrate`, jamais `supabase db push` hors de la CI.
- Après chaque migration : `pnpm db:reset`, `pnpm db:types`, `pnpm db:check`, puis commiter la migration avec `database.types.ts`.
- Une migration destructrice (`DROP TABLE/COLUMN/SCHEMA`, `TRUNCATE`, `DELETE` sans `WHERE`) : arrête-toi et demande l'accord humain ; la ligne d'approbation n'est jamais écrite par l'agent.

Anchor: src/server/db/schema.ts
