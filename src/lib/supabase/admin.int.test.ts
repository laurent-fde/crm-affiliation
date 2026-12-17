import { config } from "dotenv";
config({ path: ".env.local", quiet: true });
import { describe, expect, it } from "vitest";
import { createAdminClient } from "@/lib/supabase/admin";

// Test de plomberie : la fabrique admin joint la base locale (supabase start) avec la clé secrète.
describe("createAdminClient", () => {
  it("répond à une requête authentifiée par la clé secrète", async () => {
    const supabase = createAdminClient();
    const { error } = await supabase.auth.admin.listUsers({ perPage: 1 });
    expect(error).toBeNull();
  });
});
