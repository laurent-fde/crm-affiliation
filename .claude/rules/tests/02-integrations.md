---
paths:
  - "src/server/integrations/**/*.test.ts"
---
# Tests unitaires — adapters de services externes

## On teste

- `src/server/integrations/<service>.test.ts` à côté de l'adapter, sans réseau.
- Clé absente → fonction désactivée, sans exception (règle n° 4 de `strategie.md`).
- La traduction entre le format du fournisseur et le vocabulaire du métier, sur une réponse fixe : un faux service (`fetch` simulé), jamais le vrai.
- Les vrais appels au service externe se vérifient au smoke test, jamais dans un test.

## On n'y teste pas

- Ce que le service métier fait du résultat de l'adapter : `02-services.md`, adapter remplacé par un faux.
- L'authentification d'un webhook entrant : `01-presentation-adapters.md` (règle n° 10).
- Le message « fonction désactivée » à l'écran : contrôle visuel, sauf décision du plan de la story.

## Cycle

- Un test porte le numéro de son critère : `it("AC1 — …")`.
- Il est écrit et vu rouge, sur son assertion, avant le code.
- Un test figé ne se modifie pas pendant le code ; s'il semble faux, on s'arrête et on le signale.
- `Test focused` : `pnpm vitest run <fichiers>`.

Anchor: src/lib/supabase/admin.ts (provisoire, remplacée par le premier test d'adapter)
