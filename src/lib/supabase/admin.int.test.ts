import { config } from "dotenv";
config({ path: ".env.local", quiet: true });
import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { requireEnv } from "@/lib/env";

// Test de plomberie : la base locale (supabase start) répond avec la clé secrète.
describe("Supabase local", () => {
  it("répond à une requête authentifiée par la clé secrète", async () => {
    const supabase = createClient(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), requireEnv("SUPABASE_SECRET_KEY"), {
      auth: { persistSession: false },
    });
    const { error } = await supabase.auth.admin.listUsers({ perPage: 1 });
    expect(error).toBeNull();
  });
});
