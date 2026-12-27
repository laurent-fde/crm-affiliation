/**
 * Schéma de la base (ADR 011) : la seule source du schéma. Chaque table qui porte `domain_id`
 * active le RLS (`.enableRLS()`) et déclare ses politiques (`pgPolicy`) ici même (ADR 010).
 * Après une modification : `pnpm db:migration <nom>`, puis pousser : la CI rejoue les migrations
 * et publie les types à commiter (artefact `database-types`).
 *
 * Exemple de forme (s02 créera la première vraie table) :
 *   export const domains = pgTable("domains", { ... }, (t) => [pgPolicy(...)]).enableRLS();
 */
export {};
