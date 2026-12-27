import { defineConfig } from "drizzle-kit";

// Drizzle sert au SCHÉMA et à la GÉNÉRATION des migrations (ADR 011).
// Les migrations sont appliquées par le CLI Supabase, en CI seulement :
// `supabase start` sur le Supabase temporaire de ci.yml, `supabase db push` en production (deploy.yml).
// Ne jamais lancer `drizzle-kit push` ni `drizzle-kit migrate`.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/server/db/schema.ts",
  out: "./supabase/migrations",
  migrations: { prefix: "supabase" },
  entities: { roles: { provider: "supabase" } },
  // Adresse du Supabase temporaire de la CI (identifiants publics), jamais la production.
  // `drizzle-kit check` compare des fichiers : aucune base n'a besoin de tourner.
  dbCredentials: { url: "postgresql://postgres:postgres@127.0.0.1:54322/postgres" },
});
