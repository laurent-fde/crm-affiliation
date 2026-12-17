---
paths:
  - "src/server/**"
---
# Intégrations — un adapter par service externe

- Un fichier par service externe : `src/server/integrations/<service>.ts`. C'est le seul fichier qui connaît l'API, les URL et le format de ce service.
- L'adapter expose des fonctions dans le vocabulaire du métier, jamais les types bruts du fournisseur.
- Sa clé se lit avec `requireEnv` ; une clé absente désactive la fonction et l'affiche, sans exception (voir `00-general/erreurs-et-logs.md`).
- Le service reçoit l'adapter en paramètre ; en test, il est remplacé par un faux. Aucun test n'appelle le vrai service externe.
- Un webhook entrant passe par son Route Handler, puis par un service ; l'adapter ne reçoit pas de webhook.

Anchor: src/lib/supabase/admin.ts (provisoire, remplacée par le premier fichier de s02)
