---
paths:
  - "**/*.test.ts"
  - "e2e/**"
---

# Stratégie de tests

## Définition de fini

Une story est finie quand chaque contrôle ci-dessous est vert, au moment indiqué :

| #   | Contrôle             | Commande                             | Quand                                                     |
| --- | -------------------- | ------------------------------------ | --------------------------------------------------------- |
| 1   | Lint et format       | `pnpm lint`, `pnpm format:check`     | pre-commit                                                |
| 2   | Typage               | `pnpm typecheck`                     | une fois après la dernière modification, et au pre-commit |
| 3   | Tests unitaires      | `pnpm test:unit`                     | ciblés par tâche, puis une fois à la fin                  |
| 4   | Tests d'intégration  | `pnpm test:integration`              | Supabase local démarré, fin de story et pre-push          |
| 5   | Migrations           | `pnpm db:check`                      | avant un commit qui touche le schéma (le pre-commit ne lance que `check-migrations.sh`, sans `drizzle-kit check`) |
| 6   | Build                | `pnpm build`                         | pre-push et livraison                                     |
| 7   | E2E de la story      | `pnpm e2e`                           | à la livraison seulement                                  |

Puis : revue sans critique ouverte ; contrôle visuel en clair et en sombre, avec captures ; test humain (plus bas).

## Où tester

Chaque règle se teste une seule fois, à la couche où elle vit :

| Couche                     | Niveau                                                                       | Rule                                |
| -------------------------- | ---------------------------------------------------------------------------- | ----------------------------------- |
| Server Actions et routes   | unitaire, service simulé                                                     | `tests/01-presentation-adapters.md` |
| Policies                   | unitaire, sans double                                                        | `tests/02-policies.md`              |
| Services et helpers        | unitaire, repositories et adapters simulés                                   | `tests/02-services.md`              |
| Adapters externes          | unitaire, faux service                                                       | `tests/02-integrations.md`          |
| Repositories, schéma, RLS  | intégration sur la base locale                                               | `tests/03-donnees-integration.md`   |
| Parcours utilisateur       | un E2E par story, au ship                                                    | `tests/01-presentation-e2e.md`      |
| Composants                 | aucun, sauf logique propre à l'app, testée nulle part ailleurs, parcours clé | `tests/01-presentation-adapters.md` |

## Règles à protéger

Un seul niveau par règle. État de chaque ligne : « à écrire » (par la story citée).

| #   | Règle (story)                                                    | Si elle casse                    | Niveau                      | Fichier                                         | État      |
| --- | ---------------------------------------------------------------- | -------------------------------- | --------------------------- | ----------------------------------------------- | --------- |
| 1   | Matrice des 3 rôles → actions, un fichier de policy par domaine fonctionnel (s03, s05, s07, s12, s14, s15, s17, s22, s27) | Accès ouvert | Unitaire, policy | `src/server/policies/<domaine>.test.ts` | à écrire  |
| 2   | Le code court d'un domaine ne change jamais (s02)                | Campagnes Smartlead orphelines   | Unitaire, service           | `src/server/services/domains.test.ts`           | à écrire  |
| 3   | Statut de validité déduit du résultat du vérificateur (s09)      | Faux « valide », envois en bounce | Unitaire, service          | `src/server/services/verification.test.ts`      | à écrire  |
| 4   | Sans clé Smartlead, fonction désactivée sans erreur (s17)        | Plantage en pilote               | Unitaire, adapter           | `src/server/integrations/smartlead.test.ts`     | à écrire  |
| 5   | Un email n'existe qu'une fois par domaine (s07)                  | Doublons, compteurs faux         | Intégration, contrainte SQL | `src/server/repositories/contacts.int.test.ts`  | à écrire  |
| 6   | Un user du domaine A ne voit rien du domaine B (s06)             | Fuite de données                 | Intégration, RLS            | `src/server/repositories/domains.int.test.ts`   | à écrire  |
| 7   | Un webhook rejoué ne compte pas deux fois (s13)                  | Statut et compteurs faux         | Intégration, idempotence    | `src/server/repositories/webhooks.int.test.ts`  | à écrire  |
| 8   | Un domaine archivé n'apparaît dans aucun choix de domaine (s26)  | Import dans un domaine mort      | Intégration, repository     | `src/server/repositories/domains.int.test.ts`   | à écrire  |
| 9   | Un refus de policy devient un 403 ou un message, une seule fois  | Erreur 500, détail qui fuit      | Unitaire, action/route      | `src/app/<route>/actions.test.ts`               | à écrire  |
| 10  | Un webhook non authentifié est refusé (s13)                      | N'importe qui marque « utilisé » | Unitaire, route             | `src/app/api/webhooks/<source>/route.test.ts`   | à écrire  |
| 11  | Connexion de l'admin, arrivée sur le dashboard (s01)             | Personne n'entre                 | E2E, 1 scénario             | `e2e/s01-admin-sign-in.spec.ts`                 | à écrire  |
| 12  | Import d'un CSV, contacts visibles dans la liste (s07)           | Boucle de valeur cassée          | E2E, 1 scénario             | `e2e/s07-import-csv.spec.ts`                    | à écrire  |
| 13  | Bascule clair/sombre, rendu des écrans                           | Gêne visuelle                    | Contrôle visuel (captures)  | —                                               | à écrire  |

## Ce qu'on ne teste pas

| Quoi                                     | Pourquoi                                                                                                                                                                                          |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Libellés et composants d'affichage       | Pas de test par défaut : le contrôle visuel les couvre. Un test seulement quand l'affichage porte une règle importante (ex. : message « Smartlead désactivé » sans clé), décidé dans le plan de la story et compté dans le budget. |
| Vrais appels Resend et Smartlead         | Remplacés par un faux en test (rule `integrations.md`) ; vérifiés au smoke test.                                                                                                                  |
| Temps réel de s24                        | Son E2E se décide dans sa story.                                                                                                                                                                  |

## Données de test

- Base locale Supabase (`pnpm db:start`), remise à zéro par `pnpm db:reset`, qui rejoue les migrations puis `supabase/seed.sql`.
- Le seed est vide aujourd'hui. Les comptes de test de deux domaines sont à créer par s01, dans le seed.
- Jamais de vrai compte ni de donnée réelle.
- Base de test : Supabase local (Postgres), base `127.0.0.1:54322`, API `127.0.0.1:54321`, jamais un hôte distant.
- Réinitialisation : `pnpm db:reset` (migrations puis `supabase/seed.sql`).
- Provisoire : l'intégration porte sur la fabrique `createAdminClient()` en attendant le premier repository (s02). Le seed déterministe de deux domaines arrive avec s01 ; « relancé deux fois, même état » sera vérifié à ce moment.

Trace relevée par Laurent le 18/12/2026 (ST-04) :

| Commande                                      | Code de sortie | Résultat                                |
| --------------------------------------------- | -------------- | --------------------------------------- |
| `pnpm vitest run src/lib/env.test.ts` (ciblé) | 0              | 1 fichier                               |
| `pnpm test:unit`                              | 0              | 37 passed                               |
| `pnpm test:integration`                       | 0              | 1 passed                                |
| `pnpm db:stop`, puis `pnpm test:integration`  | 1              | `AuthRetryableFetchError: fetch failed` |
| `pnpm db:start`, puis `pnpm test:integration` | 0              | de nouveau vert                         |

## Test humain

Avant de livrer une story avec écran, Laurent parcourt l'écran en clair et en sombre et juge le sens du parcours et les textes.

## Méthode

- Un test par critère d'acceptation, jamais plusieurs ; son nom porte le critère : `it("AC1 — …")`.
- Budget : `Test budget` de `AGENTS.local.md`, par story. Une story qui en demande plus s'arrête ; le plan ne relève jamais le budget.
- Rouge d'abord : le test d'acceptation échoue sur son assertion avant tout code (jamais sur un import ou un setup cassé), puis il est gelé ; un test gelé ne se modifie plus, un test jugé faux se signale.
- Neutralisation : supprime la règle que le test nomme, il doit devenir rouge. Un test qui reste vert sans la règle est pire que pas de test.
- Chaque commande une seule fois : tests ciblés par tâche (`pnpm vitest run <fichiers>`), suite complète une fois, E2E et build au ship.

Anchor: src/lib/env.test.ts
