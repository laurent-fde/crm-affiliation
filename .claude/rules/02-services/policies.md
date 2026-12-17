---
paths:
  - "src/server/policies/**"
---
# Policies — la matrice rôle → actions

- Un fichier par domaine fonctionnel : `src/server/policies/<domaine>.ts`. C'est le seul endroit où un rôle décide d'une action : aucune règle de rôle dans un service, une Server Action ou un composant.
- Une policy répond sur un objet précis (cet enregistrement, ce périmètre), jamais sur un type seul.
- Chaque service l'appelle avant d'agir ; un refus devient un résultat typé avec un message en français.
- La matrice se teste une seule fois, dans le test unitaire de la policy ; les services ne retestent pas les rôles.
- La policy ne remplace pas le cloisonnement RLS de la base : les deux existent, la base reste le dernier rempart.

Anchor: src/server/policies/README.md (provisoire, remplacée par le premier fichier de s02)
