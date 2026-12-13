# Index des rules et des pistes AG-99

Ce fichier est hors de `.claude/rules/` : il n'est pas chargé à chaque session. Il dit quelles rules existent et où vit chaque piste de la leçon AG-99.

## Rules

| Rule | Chemins | Ce qu'elle couvre | Quand la lire |
| --- | --- | --- | --- |
| `.claude/rules/supabase.md` | `**/src/lib/supabase/**` | Fabriques de clients : `server` (RLS) par défaut, `admin` réservé aux webhooks et tâches de fond, `requireEnv`, types régénérés après migration | Avant de modifier un fichier sous `src/lib/supabase/` |
| `.claude/rules/tests.md` | `**/*.test.ts`, `**/*.test.tsx`, `**/*.int.test.ts`, `**/e2e/**` | Où va chaque test (unitaire, intégration, E2E), nommage `AC<n> — …`, commandes | Avant d'écrire ou de modifier un test |

## Pistes AG-99

| Famille | Piste | État |
| --- | --- | --- |
| Structure | Helpers | convention (AGENTS.local.md, Intégrations et utilitaires) |
| Structure | Nommage | convention (AGENTS.local.md, Stack et structure) |
| Structure | Routes | convention (AGENTS.local.md, Vue et routes) |
| Structure | Layouts et gabarits de page | module Design system |
| Flux | Appels client-serveur | convention (AGENTS.local.md, Vue et routes) |
| Flux | Accès aux données | rule (`supabase.md`) + convention (AGENTS.local.md, Stack et structure) |
| Flux | Autorisation | convention (AGENTS.local.md, Stack et structure) |
| Flux | Variables d'environnement | convention (AGENTS.local.md, Données et sécurité) |
| Flux | Formulaires | convention (AGENTS.local.md, Vue et routes) |
| Qualité | Validation | convention (AGENTS.local.md, Erreurs) |
| Qualité | Erreurs | convention (AGENTS.local.md, Erreurs) |
| Qualité | Logger | convention (AGENTS.local.md, Intégrations et utilitaires) |
| Qualité | Tests par couche | rule (`tests.md`) |
| Qualité | Cache | convention (AGENTS.local.md, Vue et routes) |
| Qualité | Traductions | non concerné (application en français seulement) |
| Patterns | Repository | convention (AGENTS.local.md, Stack et structure) |
| Patterns | Singleton | convention (AGENTS.local.md, Intégrations et utilitaires) |
| Patterns | Adapter | convention (AGENTS.local.md, Intégrations et utilitaires) |
| Patterns | Injection de dépendances | convention (déjà décidée : le repository reçoit le client Supabase en paramètre, `supabase.md` ; le service reçoit ses repositories, simulés par `vi.fn()` en test unitaire, `tests.md`) |

Les rules par couche s'écrivent quand une couche a son premier vrai fichier (ancre), à commencer par s02-manage-domains.
