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
| 4   | Tests d'intégration  | `pnpm test:integration`              | dans la CI, sur chaque PR (Supabase temporaire)           |
| 5   | Migrations           | `pnpm db:check`                      | avant un commit qui touche le schéma (le pre-commit ne lance que `check-migrations.sh`, sans `drizzle-kit check`) |
| 6   | Build                | `pnpm build`                         | pre-push et livraison                                     |
| 7   | E2E de la story      | `pnpm e2e`                           | dans la CI, sur chaque PR                                 |

Puis : revue sans critique ouverte ; contrôle visuel en clair et en sombre, avec captures ; test humain (plus bas).

## Où tester

Chaque règle se teste une seule fois, à la couche où elle vit :

| Couche                     | Niveau                                                                       | Rule                                |
| -------------------------- | ---------------------------------------------------------------------------- | ----------------------------------- |
| Server Actions et routes   | unitaire, service simulé                                                     | `tests/01-presentation-adapters.md` |
| Policies                   | unitaire, sans double                                                        | `tests/02-policies.md`              |
| Services et helpers        | unitaire, repositories et adapters simulés                                   | `tests/02-services.md`              |
| Adapters externes          | unitaire, faux service                                                       | `tests/02-integrations.md`          |
| Repositories, schéma, RLS  | intégration sur le Supabase temporaire de la CI                              | `tests/03-donnees-integration.md`   |
| Parcours utilisateur       | un E2E par story, dans la CI                                                 | `tests/01-presentation-e2e.md`      |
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
| 13  | Bascule clair/sombre, rendu des écrans                           | Gêne visuelle                    | Contrôle visuel (captures)  | section « Contrôle visuel » ci-dessous          | à écrire  |

## Ce qu'on ne teste pas

| Quoi                                     | Pourquoi                                                                                                                                                                                          |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Libellés et composants d'affichage       | Pas de test par défaut : le contrôle visuel les couvre. Un test seulement quand l'affichage porte une règle importante (ex. : message « Smartlead désactivé » sans clé), décidé dans le plan de la story et compté dans le budget. |
| Vrais appels Resend et Smartlead         | Remplacés par un faux en test (rule `integrations.md`) ; vérifiés au smoke test.                                                                                                                  |
| Temps réel de s24                        | Son E2E se décide dans sa story.                                                                                                                                                                  |

## Données de test

- Supabase temporaire, créé vide par la CI à chaque run (`supabase start`, qui joue les migrations puis `supabase/seed.sql`) et détruit avec le job (ADR 014).
- Le seed est vide aujourd'hui. Les comptes de test de deux domaines sont à créer par s01, dans le seed.
- Jamais de vrai compte ni de donnée réelle.
- Sur la machine de la CI : base `127.0.0.1:54322`, API `127.0.0.1:54321`. Jamais un hôte distant : `pnpm test:integration` le refuse, et `pnpm e2e` refuse de tourner hors de la CI.
- Réinitialisation : aucune commande, chaque run repart de zéro.
- Provisoire : l'intégration porte sur la fabrique `createAdminClient()` en attendant le premier repository (s02). Le seed déterministe de deux domaines arrive avec s01 ; « relancé deux fois, même état » sera vérifié à ce moment.

Trace relevée par Laurent le 18/12/2026 (ST-04). Historique : elle date du Supabase local, retiré le 27/12/2026 (ADR 014) ; `pnpm db:start` et `pnpm db:stop` n'existent plus.

| Commande                                      | Code de sortie | Résultat                                |
| --------------------------------------------- | -------------- | --------------------------------------- |
| `pnpm vitest run src/lib/env.test.ts` (ciblé) | 0              | 1 fichier                               |
| `pnpm test:unit`                              | 0              | 37 passed                               |
| `pnpm test:integration`                       | 0              | 1 passed                                |
| `pnpm db:stop`, puis `pnpm test:integration`  | 1              | `AuthRetryableFetchError: fetch failed` |
| `pnpm db:start`, puis `pnpm test:integration` | 0              | de nouveau vert                         |

## Contrôle visuel

- Quand : à chaque story avec écran, une fois, avant la revue.
- Comment : l'agent ouvre l'écran avec Playwright (`UI check: browser via playwright`), une capture par thème et par format : clair et sombre × bureau (1440 × 900) et mobile (390 × 844), soit 4 captures par écran.
- Où : les captures vont dans `.ztp/evidence/<id>/` (ignoré par git) ; la liste des défauts et leur sort va dans `docs/verif/<id>.md`.
- Quoi : ce qui est cassé (texte coupé, débordement horizontal, bouton hors écran, contraste illisible, erreur dans la console). Rien n'est mesuré (règle du design system).
- Ce qui n'a pas pu être vu se dit, écran par écran.
- `toHaveScreenshot()` n'est pas utilisé tant que les écrans bougent.
- Le contrôle visuel ne remplace pas l'E2E : le spec sur un effet reste prévu en s01 (connexion), et le scénario « enregistrement cassé → rouge » en s02.

Trace de la première passe, le 18/12/2026 (page d'accueil `/`) :

| Point vérifié                  | Résultat                                                                                         |
| ------------------------------ | ------------------------------------------------------------------------------------------------ |
| Captures                       | 4 : `accueil-{clair,sombre}-{bureau,mobile}.png` dans `.ztp/evidence/controle-visuel-accueil/` |
| Réponse HTTP                   | 200 sur les 4                                                                                    |
| Débordement horizontal         | aucun                                                                                            |
| Erreurs console                | 0                                                                                                |
| Titre                          | lisible et centré dans les deux thèmes                                                           |
| Défaut 1                       | pas de bouton de bascule clair/sombre, l'app suit seulement `prefers-color-scheme` → design system |
| Défaut 2                       | police Geist chargée par `layout.tsx` mais Arial imposé par `globals.css` → design system         |
| Non vu                         | rien à cliquer, la page n'a qu'un titre : normal à ce stade                                      |

## Test humain

- Quel écran : chaque écran nouveau ou modifié par la story.
- Quand : après la revue, avant le merge.
- Ce que Laurent vérifie : le sens du parcours, les textes, l'action attendue évidente, le rendu en clair et en sombre.

## Méthode

- Un test par critère d'acceptation, jamais plusieurs ; son nom porte le critère : `it("AC1 — …")`.
- Budget : `Test budget` de `AGENTS.local.md`, par story. Une story qui en demande plus s'arrête ; le plan ne relève jamais le budget.
- Rouge d'abord : le test d'acceptation échoue sur son assertion avant tout code (jamais sur un import ou un setup cassé), puis il est gelé ; un test gelé ne se modifie plus, un test jugé faux se signale.
- Neutralisation : supprime la règle que le test nomme, il doit devenir rouge. Un test qui reste vert sans la règle est pire que pas de test.
- Chaque commande une seule fois : tests ciblés par tâche (`pnpm vitest run <fichiers>`), suite complète une fois, intégration et E2E dans la CI, build au ship.

Anchor: src/lib/env.test.ts
