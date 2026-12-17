---
validated: yes
track: chore
---
# Plan — Chore rules-par-couche

Branch: `chore/rules-par-couche`

## Goal
Ranger `.claude/rules/` par couche (00-general, 01-presentation, 02-services, 03-donnees) avec des rules génériques réutilisables d'un projet à l'autre (software factory), ajouter la stratégie de tests et une rule de test par couche, et ne garder dans `AGENTS.local.md` que le spécifique au projet.

## Done when
- `.claude/rules/` ne contient plus aucun `.md` à la racine ; chaque fichier est dans `00-general/`, `01-presentation/`, `02-services/`, `03-donnees/` ou `tests/`.
- `.claude/rules/tests/strategie.md` existe : définition de fini, niveau de test par couche, budget, test rouge d'abord, neutralisation.
- `.claude/rules/tests/` a une rule par couche : présentation (E2E), services (unitaire), données (intégration).
- Les 18 pistes AG-99 « concernées » de `.claude/RULES-INDEX.md` pointent chacune vers une rule (plus aucune « convention AGENTS.local.md ») ; « Traductions » reste « non concerné ».
- Aucune rule ne cite un nom métier du projet (contacts, domaines, Smartlead…) : les exemples utilisent `<domaine>`. Contrôle : `grep -riE "contact|smartlead|affili" .claude/rules` ne renvoie rien.
- Chaque rule : frontmatter `paths:` dont chaque glob correspond à au moins un fichier ou dossier existant, quelques lignes impératives, une ligne `Anchor:`.
- Les conventions déplacées n'existent plus en double : `AGENTS.local.md` « Project conventions » garde le spécifique (stack et versions, ADR, approbation des migrations destructrices par Laurent, fichiers `.env*`, commits) et renvoie aux rules par la table « Zone rules », mise à jour.
- `AGENTS.md` réassemblé par `install.sh` : son diff ne touche que la partie issue d'`AGENTS.local.md`.

## Files
- `.claude/rules/**` (créer, déplacer `supabase.md` → `03-donnees/`, remplacer `tests.md` par `tests/`)
- `.claude/RULES-INDEX.md`
- `AGENTS.local.md` (section « Project conventions » seulement)
- `AGENTS.md` (régénéré par `install.sh`, jamais édité à la main)
- `docs/plans/rules-par-couche.md`

## Escalation check
Code produit qui change un comportement : non · migration : non · autorisation : non (aucune policy écrite, la rule décrit la convention déjà décidée dans l'ADR 010) · contrat d'API : non · règle métier : non · dépendance ajoutée : non.

## Ancres (point à valider)
`ztp-architect` dit « pas d'ancre dans le repo, pas de rule ». Les couches services, policies, présentation et intégrations n'ont pas encore de vrai fichier. Proposition : leurs rules s'écrivent maintenant (Mike les demande), avec `Anchor: <README de la couche> (provisoire, remplacée par le premier fichier de s02)`. s02 remplacera l'ancre.

## Verification
Une fois, à la fin :
1. Script : pour chaque rule, chaque glob de `paths:` correspond à un fichier ou dossier existant ; chaque `Anchor:` existe.
2. Le `grep` « nom métier » ci-dessus est vide.
3. `pnpm format:check` (les fichiers Markdown touchés).
4. `install.sh --check` avant, puis réassemblage d'`AGENTS.md` ; relire le diff.
Aucune suite de tests : aucun code ne change.

## Tasks (ordered)
1. [x] Créer `00-general/` : `structure.md` (couches, sens des dépendances, nommage, alias, helpers), `erreurs-et-logs.md` (résultat typé, exceptions, logger, `requireEnv`).
2. [x] Créer `01-presentation/` : `vue-et-routes.md` (routes, lecture par service, Server Actions, formulaires, cache, webhooks).
3. [x] Créer `02-services/` : `services.md` (un fichier par domaine fonctionnel, validation zod, policy avant d'agir), `policies.md`, `integrations.md` (adapters).
4. [x] Créer `03-donnees/` : déplacer `supabase.md`, ajouter `repositories.md` et `schema-et-migrations.md` (Drizzle, RLS, contraintes SQL, migrations).
5. [x] Créer `tests/` : `strategie.md`, `01-presentation-e2e.md`, `02-services-unitaire.md`, `03-donnees-integration.md` ; supprimer `tests.md`.
6. [x] Réécrire `.claude/RULES-INDEX.md` (tableau des rules par couche + pistes AG-99 → rule).
7. [x] Alléger `AGENTS.local.md` « Project conventions » et mettre à jour la table « Zone rules ».
8. [x] Réassembler `AGENTS.md` avec `install.sh` et lancer la vérification.
