/**
 * Garde des tests d'intégration (ADR 014) : ils écrivent en base, donc ils ne démarrent que
 * contre un Supabase temporaire servi sur la machine elle-même (celui du job `integration` de la CI).
 * Sans elle, un `NEXT_PUBLIC_SUPABASE_URL` de production recevrait des données de test.
 */
const LOCAL_HOSTS = ["127.0.0.1", "localhost"];

export default function assertLocalSupabase(): void {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const host = URL.canParse(url) ? new URL(url).hostname : null;
  if (host === null || !LOCAL_HOSTS.includes(host)) {
    throw new Error(
      `Tests d'intégration refusés : NEXT_PUBLIC_SUPABASE_URL doit viser 127.0.0.1 ou localhost (hôte reçu : ${host ?? "aucun"}). ` +
        "Ils tournent dans GitHub Actions, sur un Supabase temporaire (job « integration » de ci.yml).",
    );
  }
}
