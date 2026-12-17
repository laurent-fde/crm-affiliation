---
paths:
  - "src/server/services/**"
---
# Services — la couche métier

- Un fichier par domaine fonctionnel : `src/server/services/<domaine>.ts`, et son schéma de validation à côté : `src/server/services/<domaine>.schema.ts` (`zod`).
- Chaque commande suit le même ordre : valider l'entrée avec le schéma, appeler la policy sur l'objet précis, appliquer la règle métier, appeler le repository.
- Une erreur de validation devient un résultat typé `{ ok: false, error }` avec un message en français, jamais une exception.
- Le service n'invente aucune règle d'accès : il appelle `src/server/policies/<domaine>.ts`. Aucune règle de rôle dans un service.
- Le service ne touche jamais Supabase ni Drizzle : il reçoit ses repositories et ses adapters en paramètre.
- Une unicité ou une intégrité reste une contrainte SQL : le service traduit la violation renvoyée par le repository en résultat typé, il ne la vérifie pas lui-même avant d'écrire.

Anchor: src/server/services/README.md (provisoire, remplacée par le premier fichier de s02)
