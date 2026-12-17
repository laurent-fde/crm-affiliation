---
paths:
  - "src/server/policies/**/*.test.ts"
---
# Tests unitaires — policies

## On teste

- La matrice rôle → actions, une seule fois, dans `src/server/policies/<domaine>.test.ts` à côté de la policy (règle n° 1 de `strategie.md`).
- Sur l'objet précis : un enregistrement de son `<tenant>_id` et un d'un autre `<tenant>_id`, jamais un type seul.
- Une ligne par couple rôle → action qui compte, sans base de données ni double : la policy est une fonction pure.
- Le refus est le résultat typé que reçoit l'appelant, avec son message en français.

## On n'y teste pas

- La règle métier qui suit l'autorisation : `02-services.md`.
- Le refus transformé en 403 ou en message : `01-presentation-adapters.md`, une seule fois.
- Le cloisonnement RLS de la base : `03-donnees-integration.md`.

## Cycle

- Un test porte le numéro de son critère : `it("AC1 — …")`.
- Il est écrit et vu rouge, sur son assertion, avant le code.
- Un test figé ne se modifie pas pendant le code ; s'il semble faux, on s'arrête et on le signale.
- `Test focused` : `pnpm vitest run <fichiers>`.

Anchor: src/server/policies/README.md (provisoire, remplacée par le premier test de s02)
