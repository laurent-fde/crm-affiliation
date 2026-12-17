---
paths:
  - "**/*.test.ts"
  - "e2e/**"
---
# Stratégie de tests

- Fini = chaque critère d'acceptation a son test, vert ; la suite complète passe une fois après la dernière tâche ; le type check passe une fois après la dernière modification ; aucune régression.
- Un test par critère d'acceptation, jamais plusieurs ; son nom porte le critère : `it("AC1 — …")`.
- Chaque règle se teste une seule fois, à la couche où elle vit :

  | Couche | Niveau | Rule |
  | --- | --- | --- |
  | Policies et services | unitaire, repositories et adapters simulés | `tests/02-services-unitaire.md` |
  | Repositories, schéma, RLS | intégration sur la base locale | `tests/03-donnees-integration.md` |
  | Parcours utilisateur | un E2E par story, au ship | `tests/01-presentation-e2e.md` |
  | Composants | aucun, sauf logique propre à l'app, testée nulle part ailleurs, sur un parcours clé | — |

- Budget : `Test budget` de `AGENTS.local.md`, par story. Une story qui en demande plus s'arrête ; le plan ne relève jamais le budget.
- Rouge d'abord : le test d'acceptation échoue sur son assertion avant tout code (jamais sur un import ou un setup cassé), puis il est gelé ; un test gelé ne se modifie plus, un test jugé faux se signale.
- Neutralisation : supprime la règle que le test nomme, il doit devenir rouge. Un test qui reste vert sans la règle est pire que pas de test.
- Chaque commande une seule fois : tests ciblés par tâche (`pnpm vitest run <fichiers>`), suite complète une fois, E2E et build au ship.

Anchor: src/lib/env.test.ts
