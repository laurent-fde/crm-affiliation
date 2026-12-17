---
paths:
  - "src/**/*.test.ts"
  - "vitest.config.ts"
---
# Tests unitaires — policies, services, helpers

- `x.test.ts` à côté de `x.ts` (projet Vitest `unit`), sans base de données.
- Policy : la matrice rôle → actions, une seule fois, dans le test de `src/server/policies/<domaine>.ts`.
- Service : repositories et adapters simulés (`vi.fn()` passés en paramètre). Un cas nominal, un refus par règle métier que le service porte ; pas de retest des rôles.
- Le double simulé renvoie une valeur fixe ; il ne rejoue jamais la clause qu'il remplace.
- Vérifie ce que l'appelant reçoit (résultat typé, message), jamais quelle fonction interne a été appelée.
- Pas d'exhaustivité d'énumération : les transitions légales et un refus représentatif suffisent.
- Les alias `@/` et `server-only` sont résolus par `vitest.config.ts`. Un fichier : `pnpm vitest run <fichiers>` ; le projet : `pnpm test:unit`.

Anchor: src/lib/env.test.ts
