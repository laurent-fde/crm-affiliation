---
paths:
  - "src/server/**"
  - "src/lib/**"
---
# Erreurs, logs et variables d'environnement

- Une erreur métier attendue est un résultat typé : `{ ok: true, data } | { ok: false, error }`. Une panne (base injoignable, bug) lève une exception. Ne mélange jamais les deux.
- Tout message d'erreur montré à l'utilisateur est en français ; le détail technique reste dans le log.
- Une intégration externe absente ou non configurée (clé manquante) désactive la fonction et l'affiche, sans lever d'exception.
- Logger : une seule instance dans `src/lib/logger.ts` (`pino`), niveaux `info`, `warn`, `error`. Toute exception attrapée est tracée en `error` avant d'être relancée ou convertie.
- Jamais de secret ni de donnée personnelle en clair dans un log : les champs sensibles sont masqués par `redact`.
- Lis une variable d'environnement avec `requireEnv` de `@/lib/env`, jamais avec `process.env.X!` ; documente chaque nouvelle variable dans `.env.example`.

Anchor: src/lib/env.ts
