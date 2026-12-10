---
paths:
  - "**/src/lib/supabase/**"
---
# Supabase — fabriques de clients et types de la base

- Un fichier par type de client dans `src/lib/supabase/` : `server.ts` (identité de l'utilisateur via les cookies, RLS appliqué) est le client par défaut ; `admin.ts` (clé `SUPABASE_SECRET_KEY`, contourne le RLS) sert uniquement aux webhooks entrants et aux tâches de fond, qui vérifient eux-mêmes le domaine.
- Tout fichier de la zone commence par `import "server-only"`, sauf `database.types.ts` (généré, types seulement). Aucune clé secrète n'atteint un composant client.
- Les variables d'environnement se lisent avec `requireEnv` de `@/lib/env`, jamais avec `process.env.X!`.
- Une fabrique ne contient aucune requête métier : les requêtes vivent dans `src/server/repositories/`, qui reçoivent le client en paramètre.
- Après toute migration de `supabase/migrations/` : `pnpm db:types`, puis commiter `src/lib/supabase/database.types.ts`.

Anchor: src/lib/supabase/server.ts
