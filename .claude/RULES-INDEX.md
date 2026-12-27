# Index des rules et des pistes AG-99

Ce fichier est hors de `.claude/rules/` : il n'est pas chargé à chaque session. Il dit quelles rules existent, où vit chaque piste de la leçon AG-99, et ce qui reste propre au projet (`AGENTS.local.md`, « Project conventions »).

Les rules sont génériques (aucun nom métier, exemples en `<domaine>`, `<service>`, `<tenant>`) et rangées par couche. Claude Code les découvre récursivement dans les sous-dossiers ; les globs de `paths:` sont relatifs à la racine du projet.

## Rules

| Couche | Rule | Chemins | Ce qu'elle couvre |
| --- | --- | --- | --- |
| 00 Général | `00-general/structure.md` | `src/**` | Couches et sens des dépendances, injection, alias `@/`, nommage, helpers, singletons |
| 00 Général | `00-general/erreurs-et-logs.md` | `src/server/**`, `src/lib/**` | Résultat typé ou exception, messages en français, intégration absente, logger, `requireEnv` |
| 01 Présentation | `01-presentation/vue-et-routes.md` | `src/app/**` | Groupes de routes, `proxy.ts`, lecture par service, Server Actions, formulaires, cache, webhooks |
| 02 Services | `02-services/services.md` | `src/server/services/**` | Un fichier par domaine, validation `zod`, policy avant d'agir, contraintes laissées au SQL |
| 02 Services | `02-services/policies.md` | `src/server/policies/**` | Matrice rôle → actions, sur l'objet précis, testée une fois |
| 02 Services | `02-services/integrations.md` | `src/server/**` | Un adapter par service externe, clé absente, faux en test |
| 03 Données | `03-donnees/supabase.md` | `src/lib/supabase/**` | Fabriques `server` et `admin`, `server-only`, types régénérés |
| 03 Données | `03-donnees/repositories.md` | `src/server/repositories/**` | Seul accès à la base, client en paramètre, pas de règle métier |
| 03 Données | `03-donnees/schema-et-migrations.md` | `src/server/db/**`, `supabase/migrations/**` | Schéma Drizzle seule source, RLS, contraintes SQL, migrations générées |
| Tests | `tests/strategie.md` | `**/*.test.ts`, `e2e/**` | Définition de fini, niveau par couche, budget, rouge d'abord, neutralisation |
| Tests | `tests/01-presentation-e2e.md` | `e2e/**`, `playwright.config.ts` | Un E2E par story, effet observé, sélecteurs stables, dans la CI |
| Tests | `tests/01-presentation-adapters.md` | `src/app/**/*.test.ts` | Server Actions et routes : parsing, refus → 403 ou message une fois, webhook non authentifié, service simulé |
| Tests | `tests/02-policies.md` | `src/server/policies/**/*.test.ts` | Matrice rôle → actions, une seule fois, sur l'objet précis |
| Tests | `tests/02-services.md` | `src/server/services/**/*.test.ts`, `src/lib/**/*.test.ts`, `vitest.config.ts` | Une règle métier par test, repositories simulés, effet et absence d'écriture, helpers |
| Tests | `tests/02-integrations.md` | `src/server/integrations/**/*.test.ts` | Clé absente → désactivée, faux service, vrais appels au smoke test |
| Tests | `tests/03-donnees-integration.md` | `src/**/*.int.test.ts` | Repositories et RLS sur le Supabase temporaire de la CI, appel direct, seulement ce que seul SQL prouve |

Ancres provisoires (couches sans vrai fichier) : `vue-et-routes.md`, `services.md`, `policies.md`, `integrations.md`, `repositories.md`, et côté tests `tests/01-presentation-adapters.md`, `tests/02-policies.md`, `tests/02-integrations.md`. La première story qui écrit un fichier dans la couche (s02) remplace l'ancre ; `integrations.md` resserre alors ses chemins sur `src/server/integrations/**`.

## Pistes AG-99

| Famille | Piste | État |
| --- | --- | --- |
| Structure | Helpers | rule (`00-general/structure.md`) |
| Structure | Nommage | rule (`00-general/structure.md`) |
| Structure | Routes | rule (`01-presentation/vue-et-routes.md`) |
| Structure | Layouts et gabarits de page | module Design system |
| Flux | Appels client-serveur | rule (`01-presentation/vue-et-routes.md`) |
| Flux | Accès aux données | rule (`03-donnees/repositories.md`, `03-donnees/supabase.md`, `03-donnees/schema-et-migrations.md`) |
| Flux | Autorisation | rule (`02-services/policies.md`) |
| Flux | Variables d'environnement | rule (`00-general/erreurs-et-logs.md`) |
| Flux | Formulaires | rule (`01-presentation/vue-et-routes.md`) |
| Qualité | Validation | rule (`02-services/services.md`) |
| Qualité | Erreurs | rule (`00-general/erreurs-et-logs.md`) |
| Qualité | Logger | rule (`00-general/erreurs-et-logs.md`) |
| Qualité | Tests par couche | rule (`tests/strategie.md` et une rule par couche dans `tests/`) |
| Qualité | Cache | rule (`01-presentation/vue-et-routes.md`) |
| Qualité | Traductions | non concerné (application en français seulement) |
| Patterns | Repository | rule (`03-donnees/repositories.md`) |
| Patterns | Singleton | rule (`00-general/structure.md`) |
| Patterns | Adapter | rule (`02-services/integrations.md`) |
| Patterns | Injection de dépendances | rule (`00-general/structure.md`) |
