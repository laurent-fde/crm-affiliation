---
paths:
  - "src/server/repositories/**"
---
# Repositories — la couche persistance

- Un fichier par domaine fonctionnel : `src/server/repositories/<domaine>.ts`. C'est le seul endroit de l'application qui envoie une requête à la base.
- Chaque fonction reçoit le client Supabase en paramètre, jamais une instance importée ; le client `server` (RLS) par défaut, le client `admin` seulement pour un webhook ou une tâche de fond.
- Requêtes uniquement par le client Supabase, typées par `database.types.ts`. Drizzle n'ouvre aucune connexion depuis l'application.
- Aucune règle métier ni de rôle : le repository lit et écrit, il renvoie les données ou l'erreur de la base (violation de contrainte comprise) au service.

Anchor: src/server/repositories/README.md (provisoire, remplacée par le premier fichier de s02)
