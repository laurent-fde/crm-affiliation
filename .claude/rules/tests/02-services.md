---
paths:
  - "src/server/services/**/*.test.ts"
  - "src/lib/**/*.test.ts"
  - "vitest.config.ts"
---
# Tests unitaires — services et helpers

## On teste

- `x.test.ts` à côté de `x.ts` (projet Vitest `unit`), sans base de données.
- Une règle métier par test : les cas légaux et un refus représentatif par règle que le service porte ; pas d'exhaustivité d'énumération.
- Repositories et adapters simulés (`vi.fn()` passés en paramètre). Le double renvoie une valeur fixe ; il ne rejoue jamais la clause qu'il remplace.
- On vérifie ce que l'appelant reçoit (résultat typé, message) et l'effet à la frontière du service : l'écriture reçue par le repository simulé, ou son absence après un refus. Jamais quelle fonction interne a été appelée.
- Les helpers de `src/lib/` se testent ici, de la même façon.
- Les alias `@/` et `server-only` sont résolus par `vitest.config.ts`. Le projet : `pnpm test:unit`.

```ts
it("AC2 — refuse <action> quand <règle>", async () => {
  const repo = { get: vi.fn().mockResolvedValue({ id: "1", <champ>: <valeur> }), update: vi.fn() };
  const result = await <action>(repo, { id: "1" });
  expect(result).toEqual({ ok: false, error: "<message>" });
  expect(repo.update).not.toHaveBeenCalled();
});
```

Chevauchement : `src/lib/**/*.test.ts` attrape aussi les `*.int.test.ts` de `src/lib/` ; le glob ne les exclut pas, faute de syntaxe d'exclusion vérifiée. Un `*.int.test.ts` suit `03-donnees-integration.md`.

## On n'y teste pas

- Les rôles : `02-policies.md`, une seule fois.
- Le refus transformé en 403 ou en message, le parsing d'une entrée de formulaire ou de route : `01-presentation-adapters.md`.
- Une unicité, une clause de périmètre, l'idempotence d'une écriture : `03-donnees-integration.md`.
- La clé absente et le format d'un service externe : `02-integrations.md`.

## Cycle

- Un test porte le numéro de son critère : `it("AC1 — …")`.
- Il est écrit et vu rouge, sur son assertion, avant le code.
- Un test figé ne se modifie pas pendant le code ; s'il semble faux, on s'arrête et on le signale.
- `Test focused` : `pnpm vitest run <fichiers>`.

Anchor: src/lib/env.test.ts
