# ADR 010 — Autorisation : RLS par domaine et matrice des rôles dans src/server/policies/

- Status: accepted
- Date: 2026-12-08
- Scope: framing

## Context
Le PRD décrit 3 rôles (admin central, admin de domaine, user de domaine) et un cloisonnement strict entre domaines (critère de réussite n° 4). Les droits par rôle sont répartis dans les stories (s03 AC6, s05, s07, s12, s14, s15, s17, s19, s21, s22), et s05 demande une matrice définie à un seul endroit. Le dashboard temps réel (s24) fait écouter la base directement par le navigateur. Un utilisateur appartient à un seul domaine (décision du 2026-12-08).

## Decision
L'autorisation vit à deux endroits complémentaires :
- **Base** : des politiques RLS sur chaque table qui porte `domain_id`, qui limitent un membre à son domaine et laissent l'admin central lire tous les domaines. Elles sont créées dans la même migration que la table.
- **Code** : une matrice rôle → actions dans `src/server/policies/`, un fichier par domaine fonctionnel. Chaque service l'appelle avant d'agir, sur l'objet précis concerné. La matrice est testée une seule fois, en test unitaire ; les services ne retestent pas les rôles.

## Considered options
- CASL pour la matrice — rejeté : une dépendance de plus pour 3 rôles sans droits par champ.
- RLS seul, rôles compris — rejeté : les règles métier par rôle sont plus dures à lire et à tester en SQL.
- Contrôles dans le code seul — rejeté : le temps réel lit la base sans passer par le serveur, et une requête oubliée ne serait plus cloisonnée.

## Consequences
Une requête oubliée reste cloisonnée par domaine. Une nouvelle règle de rôle s'ajoute à un seul endroit. À surveiller : un droit vérifié sur un type seul (« un contact ») au lieu d'un objet précis ne protège rien, et la clé `service_role` contourne le RLS : elle reste réservée aux webhooks et aux tâches de fond, qui vérifient eux-mêmes le domaine.
