import { defineConfig } from "drizzle-kit";

// Drizzle sert au SCHÉMA et à la GÉNÉRATION des migrations (ADR 011).
// Les migrations sont appliquées par le CLI Supabase : `pnpm db:reset` en local, `supabase db push` en CI.
// Ne jamais lancer `drizzle-kit push` ni `drizzle-kit migrate`.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/server/db/schema.ts",
  out: "./supabase/migrations",
  migrations: { prefix: "supabase" },
  entities: { roles: { provider: "supabase" } },
  // Base LOCALE uniquement (identifiants publics du Supabase local), pour `drizzle-kit check`.
  dbCredentials: { url: "postgresql://postgres:postgres@127.0.0.1:54322/postgres" },
});
