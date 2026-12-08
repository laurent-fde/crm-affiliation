---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "**/*.int.test.ts"
  - "**/e2e/**"
---
# Tests — où va chaque test, et comment il se lance

- Unitaire : `x.test.ts` à côté de `x.ts` (projet Vitest `unit`). Un service se teste avec ses repositories simulés (`vi.fn()` passés en paramètre), sans base.
- Intégration : `x.int.test.ts` à côté du repository ou de la migration testée (projet Vitest `integration`), sur le Supabase local (`pnpm db:start`), avec les variables de `.env.local` chargées par `dotenv`. Le cloisonnement RLS se teste ici, en se connectant avec de vrais utilisateurs de deux domaines différents.
- E2E : `e2e/<story-id>.spec.ts` (Playwright, Chromium), lancé au ship seulement.
- Un test d'acceptation porte le critère dans son nom : `it("AC1 — …")`.
- Test focused : `pnpm vitest run <fichiers>` ; tout un projet : `pnpm test:unit` ou `pnpm test:integration`.
- Les alias `@/` et `server-only` sont résolus par `vitest.config.ts`.

Anchor: src/lib/env.test.ts, src/lib/supabase/admin.int.test.ts
