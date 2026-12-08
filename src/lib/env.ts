/**
 * Lecture des variables d'environnement. Une variable manquante est une erreur
 * explicite au démarrage, jamais une valeur vide silencieuse.
 */
export function requireEnv(name: string, source: Record<string, string | undefined> = process.env): string {
  const value = source[name]?.trim();
  if (!value) {
    throw new Error(`Variable d'environnement manquante : ${name} (voir .env.example)`);
  }
  return value;
}
