---
paths:
  - "src/**/*.int.test.ts"
---
# Tests d'intégration — repositories, schéma, RLS

## On teste

- `x.int.test.ts` à côté du repository ou de la fabrique testée (projet Vitest `integration`), sur la base locale démarrée (`pnpm db:start`).
- Seuls tests sur une vraie base. Ils couvrent ce qu'aucune lecture ne voit : la clause de périmètre de chaque requête, l'ordre d'une écriture rejouable (idempotence), une contrainte SQL.
- Appelle le repository directement, jamais à travers le service (qui refuserait avant d'atteindre la base) ; jamais une requête écrite à la main dans le test à la place du code testé.
- Le cloisonnement RLS se teste en se connectant avec de vrais utilisateurs du seed, de deux périmètres différents ; un identifiant de fixture ne doit pas laisser une autre garde répondre à la place de celle testée.
- Les variables locales sont chargées par `dotenv` ; jamais une base distante.
- Les fichiers tournent l'un après l'autre (`fileParallelism: false`). Le projet : `pnpm test:integration`.

## On n'y teste pas

- Une règle métier, jamais : `02-services.md`, repositories simulés. Ici seulement ce que seul SQL prouve.
- La matrice des rôles : `02-policies.md`.
- Un parcours utilisateur : `01-presentation-e2e.md`.

## Cycle

- Un test porte le numéro de son critère : `it("AC1 — …")`.
- Il est écrit et vu rouge, sur son assertion, avant le code.
- Un test figé ne se modifie pas pendant le code ; s'il semble faux, on s'arrête et on le signale.
- `Test focused` : `pnpm vitest run <fichiers>`.

Anchor: src/lib/supabase/admin.int.test.ts
