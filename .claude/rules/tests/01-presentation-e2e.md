---
paths:
  - "e2e/**"
  - "playwright.config.ts"
---
# Tests E2E — la couche présentation

## On teste

- Un fichier par story, `e2e/<story-id>.spec.ts`, un seul scénario ; aucun quand un test unitaire ou d'intégration voit déjà tout ce que la story fait.
- Il vérifie un effet observé de l'extérieur : une URL atteinte, une ligne enregistrée puis relue, un vrai statut HTTP. Un libellé ou un bouton visible n'est pas une assertion E2E.
- Sélectionne par rôle accessible ou `data-testid`, jamais par un texte qui peut changer.
- Pas de matrice (rôles, routes, tailles d'écran en boucle) : chacune appartient à sa couche.
- Lancé par la CI seulement (`pnpm e2e`, job `integration` de `ci.yml`), sur le Supabase temporaire ; refusé sur le poste, où l'application parle à la production. Comptes de test issus du seed, jamais un vrai compte.
- Une story ne modifie pas le spec d'une autre, sauf si son changement le casse légitimement : le dossier de vérification dit lequel et pourquoi.

## On n'y teste pas

- Les rôles, routes ou tailles d'écran en matrice : `02-policies.md` pour les rôles, contrôle visuel pour l'affichage.
- Une règle métier ou un refus : `02-services.md`, `01-presentation-adapters.md`.
- Une contrainte SQL ou le cloisonnement RLS : `03-donnees-integration.md`.

## Cycle

- Un test porte le numéro de son critère : `it("AC1 — …")`.
- Il est écrit et vu rouge, sur son assertion, avant le code.
- Un test figé ne se modifie pas pendant le code ; s'il semble faux, on s'arrête et on le signale.
- Lancé par la CI seulement : `pnpm e2e` ; jamais par `Test focused`, qui ne lance que Vitest.

Anchor: e2e/home.spec.ts
