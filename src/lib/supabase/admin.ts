import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireEnv } from "@/lib/env";
import type { Database } from "./database.types";

/**
 * Client avec la clé secrète : CONTOURNE le RLS. Réservé aux webhooks entrants et aux
 * tâches de fond, qui vérifient eux-mêmes le domaine concerné. Jamais dans une page.
 */
export function createAdminClient() {
  return createClient<Database>(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), requireEnv("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
