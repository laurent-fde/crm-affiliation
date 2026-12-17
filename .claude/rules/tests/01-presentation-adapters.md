---
paths:
  - "src/app/**/*.test.ts"
---
# Tests unitaires — Server Actions et Route Handlers

## On teste

- `actions.test.ts` ou `route.test.ts` à côté du fichier testé, service simulé (`vi.fn()`), sans base de données.
- Seulement ce que le service ne fait pas : le parsing de l'entrée (`FormData`, corps, paramètres), les champs vidés, la correspondance résultat → statut ou message.
- Un refus de policy devient un 403 ou un message, testé une seule fois pour l'adapter, jamais par rôle ni par règle (règle n° 9 de `strategie.md`).
- Un webhook non authentifié est refusé avant d'atteindre le service (règle n° 10).

## On n'y teste pas

- La matrice des rôles : `02-policies.md`.
- La règle métier : `02-services.md`.
- Le format d'un service externe : `02-integrations.md`.
- Les composants d'affichage : aucun test par défaut, le contrôle visuel les couvre ; un test seulement si le plan de la story le décide.
- Le parcours complet : `01-presentation-e2e.md`.

## Cycle

- Un test porte le numéro de son critère : `it("AC1 — …")`.
- Il est écrit et vu rouge, sur son assertion, avant le code.
- Un test figé ne se modifie pas pendant le code ; s'il semble faux, on s'arrête et on le signale.
- `Test focused` : `pnpm vitest run <fichiers>`.

Anchor: src/app/layout.tsx (provisoire, remplacée par le premier test de s02)
