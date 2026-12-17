---
validated: yes
track: chore
---
# Plan — Chore strategie-tests

Branch: `chore/strategie-tests`

## Goal
Réécrire `.claude/rules/tests/strategie.md` selon la leçon ST-01 (grille de Mike) : définition de fini en commandes, règles à protéger tranchées par Laurent, ce qu'on ne teste pas, données de test, test humain.

## Done when
- La section « Définition de fini » liste 7 contrôles, chacun avec une commande qui existe dans `package.json` (`pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test:unit`, `pnpm test:integration`, `pnpm db:check`, `pnpm build`, `pnpm e2e`) et son moment ; puis revue sans critique ouverte, contrôle visuel en clair et en sombre avec captures, test humain.
- La table « Règles à protéger » contient les 13 règles validées, chacune avec : risque écrit, un seul niveau, un fichier de test, état « à écrire ». Aucune règle à deux niveaux ; au moins une règle par couche (policy, service, action/route, repository, E2E, contrôle visuel).
- « Ce qu'on ne teste pas » donne une raison par ligne, dont : libellés et composants d'affichage sans test par défaut, un test seulement quand l'affichage porte une règle importante, décidé dans le plan de la story et compté dans le budget.
- « Données de test » dit : base locale Supabase, `pnpm db:reset`, seed vide aujourd'hui, comptes de test de deux domaines à créer par s01.
- La méthode existante est conservée : un test par critère, rouge d'abord, gel, neutralisation, budget, chaque commande une fois, renvois vers les trois rules par niveau. Le frontmatter `paths` et la ligne `Anchor:` restent.
- Le fichier reste lisible : ~90 lignes au plus.

## Files
- `.claude/rules/tests/strategie.md`
- `docs/plans/strategie-tests.md`

## Escalation check
Code produit qui change un comportement : non · migration : non · autorisation : non · contrat d'API : non · règle métier : non · dépendance : non. Aucun fichier de test créé.

## Verification
`pnpm exec prettier --check .claude/rules/tests/strategie.md docs/plans/strategie-tests.md`, puis relecture contre « Done when » (compter les contrôles et les 13 lignes, vérifier chaque commande dans `package.json`). Pas de suite de tests : aucun code ne change.

## Tasks (ordered)
1. [x] Réécrire `.claude/rules/tests/strategie.md` (sections : définition de fini, où tester, règles à protéger, ce qu'on ne teste pas, données de test, test humain, méthode).
2. [x] Lancer la vérification et cocher « Done when ».

## Contenu validé par Laurent (à reprendre tel quel)

Définition de fini : lint et format (`pnpm lint`, `pnpm format:check`, pre-commit) · typage (`pnpm typecheck`, une fois après la dernière modification, et au pre-commit) · unitaires (`pnpm test:unit`, ciblés par tâche puis une fois à la fin) · intégration (`pnpm test:integration`, Supabase local démarré, fin de story et pre-push) · migrations (`pnpm db:check`, avant chaque commit) · build (`pnpm build`, pre-push et livraison) · E2E de la story (`pnpm e2e`, à la livraison seulement).

| # | Règle (story) | Si elle casse | Niveau | Fichier |
|---|---|---|---|---|
| 1 | Matrice des 3 rôles → actions (s05) | Accès ouvert | Unitaire, policy | `src/server/policies/<domaine>.test.ts` |
| 2 | Le code court d'un domaine ne change jamais (s02) | Campagnes Smartlead orphelines | Unitaire, service | `src/server/services/domains.test.ts` |
| 3 | Statut de validité déduit du résultat du vérificateur (s09) | Faux « valide », envois en bounce | Unitaire, service | `src/server/services/verification.test.ts` |
| 4 | Sans clé Smartlead, fonction désactivée sans erreur (s17) | Plantage en pilote | Unitaire, service | `src/server/services/smartlead.test.ts` |
| 5 | Un email n'existe qu'une fois par domaine (s07) | Doublons, compteurs faux | Intégration, contrainte SQL | `src/server/repositories/contacts.int.test.ts` |
| 6 | Un user du domaine A ne voit rien du domaine B (s06) | Fuite de données | Intégration, RLS | `src/server/repositories/contacts.int.test.ts` |
| 7 | Un webhook rejoué ne compte pas deux fois (s13) | Statut et compteurs faux | Intégration, idempotence | `src/server/repositories/webhooks.int.test.ts` |
| 8 | Un domaine archivé n'apparaît dans aucun choix de domaine (s26) | Import dans un domaine mort | Intégration, repository | `src/server/repositories/domains.int.test.ts` |
| 9 | Un refus de policy devient un 403 ou un message, une seule fois | Erreur 500, détail qui fuit | Unitaire, action/route | `src/app/<route>/actions.test.ts` |
| 10 | Un webhook non authentifié est refusé (s13) | N'importe qui marque « utilisé » | Unitaire, route | `src/app/api/webhooks/<source>/route.test.ts` |
| 11 | Connexion de l'admin, arrivée sur le dashboard (s01) | Personne n'entre | E2E, 1 scénario | `e2e/s01-admin-sign-in.spec.ts` |
| 12 | Import d'un CSV, contacts visibles dans la liste (s07) | Boucle de valeur cassée | E2E, 1 scénario | `e2e/s07-import-csv.spec.ts` |
| 13 | Bascule clair/sombre, rendu des écrans | Gêne visuelle | Contrôle visuel (captures) | — |

État de chaque ligne : « à écrire » (par la story citée).

Ce qu'on ne teste pas : libellés et composants d'affichage — pas de test par défaut ; un test seulement quand l'affichage porte une règle importante (ex. : message « Smartlead désactivé » sans clé), décidé dans le plan de la story et compté dans le budget · vrais appels Resend et Smartlead — remplacés par un faux en test (rule `integrations.md`), vérifiés au smoke test · temps réel de s24 — son E2E se décide dans sa story.

Test humain : avant de livrer une story avec écran, Laurent parcourt l'écran en clair et en sombre et juge le sens du parcours et les textes.
