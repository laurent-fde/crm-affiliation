---
validated: yes
track: chore
---
# Plan — Chore rules-tests-couches

Branch: `chore/rules-tests-couches`

## Goal
Une rule de test par couche de l'architecture dans `.claude/rules/tests/` (leçon ST-03), validée par Laurent.

## Done when
- `.claude/rules/tests/` contient exactement 7 fichiers : `strategie.md`, `01-presentation-adapters.md`, `01-presentation-e2e.md`, `02-policies.md`, `02-services.md`, `02-integrations.md`, `03-donnees-integration.md` ; `02-services-unitaire.md` n'existe plus.
- Frontmatter `paths` de chaque rule de couche :
  - `01-presentation-adapters.md` : `src/app/**/*.test.ts`
  - `01-presentation-e2e.md` : `e2e/**`, `playwright.config.ts` (inchangé)
  - `02-policies.md` : `src/server/policies/**/*.test.ts`
  - `02-services.md` : `src/server/services/**/*.test.ts`, `src/lib/**/*.test.ts`, `vitest.config.ts`
  - `02-integrations.md` : `src/server/integrations/**/*.test.ts`
  - `03-donnees-integration.md` : `src/**/*.int.test.ts` (inchangé)
- Chacune des 6 rules de couche a trois parties : « On teste » (quoi et comment : doubles, base, données), « On n'y teste pas » (chaque ligne nomme la couche qui s'en charge), et le même bloc « Cycle » :
  - un test porte le numéro de son critère (`AC1 — …`) ;
  - il est écrit et vu rouge avant le code ;
  - un test figé ne se modifie pas pendant le code ; s'il semble faux, on s'arrête ;
  - `Test focused` : `pnpm vitest run <fichiers>`.
- Contenu attendu :
  - adapters : le parsing ; un refus de policy devient 403 ou message, testé une seule fois (règle n° 9 de `strategie.md`) ; webhook non authentifié refusé (n° 10) ; service simulé ; composants d'affichage non testés par défaut ;
  - policies : la matrice rôle → actions, une seule fois, sur l'objet précis (n° 1) ;
  - services : une règle métier par test, repositories simulés, effet et absence d'écriture, cas légaux et un refus représentatif ; l'exemple de la leçon adapté à `<domaine>` ;
  - integrations : clé absente → désactivée (n° 4), faux service, vrais appels au smoke test ;
  - données : seulement ce que seul SQL prouve, jamais une règle métier.
- `02-services.md` signale le chevauchement : `src/lib/**/*.test.ts` attrape aussi `*.int.test.ts` ; pas d'exclusion dans le glob, faute de syntaxe vérifiée.
- Aucune règle n'est attribuée à deux couches, et les couches citées par `strategie.md` (« Où tester », « Règles à protéger ») renvoient aux nouveaux noms de fichiers.
- `RULES-INDEX.md` et la table « Zone rules » d'`AGENTS.local.md` listent les 7 rules de test avec leurs chemins ; aucune ne cite plus `02-services-unitaire.md`.
- `AGENTS.md` est réassemblé par `install.sh`, et son diff ne touche que la table Zone rules (et la ligne Intégrations externes).
- Ajout validé par Laurent après la revue des 5 agents :
  - `strategie.md` : ligne 6 (RLS) vise s06 et `src/server/repositories/domains.int.test.ts` ; ligne 8 (s26) reste en intégration, la note « au service » de s26 est signalée dans `docs/tests-candidats.md` ; ligne 1 étendue aux stories s03, s05, s07, s12, s14, s15, s17, s22, s27 (un fichier de policy par domaine fonctionnel).
  - `AGENTS.local.md` : la ligne « Intégrations externes » ne cite plus d'adapter `resend` (ADR 009 : Resend est le SMTP de Supabase Auth) ; Smartlead seul.
  - `docs/tests-candidats.md` existe : catalogue par couche des tests candidats (story, AC, nom, fichier, risque), la liste « à ne pas ajouter », les besoins du seed, les 3 trous des stories (s21, s22 AC6, s05) et les incohérences s26/s02 AC2 ; il dit qu'il est lu par `/ztp-research`, que rien n'y est un engagement, et que chaque test est décidé dans le plan de sa story.

## Files
- `.claude/rules/tests/` : 4 fichiers créés, `01-presentation-e2e.md` et `03-donnees-integration.md` modifiés (bloc Cycle, ligne « On n'y teste pas »), `02-services-unitaire.md` supprimé, `strategie.md` modifié (renvois seulement).
- `.claude/RULES-INDEX.md`
- `AGENTS.local.md` (table Zone rules)
- `AGENTS.md` (régénéré par `install.sh`, dossier `CLAUDE-ULTRA/TOOLS/zero-to-prod/`, jamais édité à la main)
- `docs/plans/rules-tests-couches.md`
- `docs/tests-candidats.md` (créé)

## Escalation check
- Code produit qui change un comportement : non (documentation pour l'agent uniquement).
- Migration de schéma : non.
- Autorisation : non (la rule décrit comment tester, elle ne change aucun droit).
- Contrat d'API : non.
- Règle métier : non.
- Dépendance ajoutée ou mise à jour : non.

## Verification
- `pnpm exec prettier --check` sur les fichiers modifiés.
- `install.sh --check` avant et après : aucune dérive des fichiers installés.
- Comptage : `ls .claude/rules/tests` donne 7 fichiers ; `grep -r "02-services-unitaire"` hors `docs/plans/` ne renvoie rien.
- Relecture de chaque frontmatter `paths`.
- Aucun test ni build : aucun code ne change. Les hooks pre-commit et pre-push tournent comme d'habitude.

## Tasks (ordered)
1. [x] Créer `02-policies.md`, `02-services.md`, `02-integrations.md` à partir de `02-services-unitaire.md`, puis supprimer ce dernier.
2. [x] Créer `01-presentation-adapters.md`.
3. [x] Ajouter le bloc Cycle et les lignes « On n'y teste pas » à `01-presentation-e2e.md` et `03-donnees-integration.md`.
4. [x] Mettre à jour les renvois de `strategie.md`.
5. [x] Mettre à jour `RULES-INDEX.md` et la table Zone rules d'`AGENTS.local.md`.
6. [x] Réassembler `AGENTS.md` avec `install.sh`, puis lancer la vérification.
7. [x] Appliquer l'ajout validé : `strategie.md` (lignes 1, 6, 8), `AGENTS.local.md` (Intégrations externes), `docs/tests-candidats.md`, puis réassembler `AGENTS.md`.
8. [x] Corrections finales demandées par Laurent : s02 AC3 dans `docs/tests-candidats.md`, « ADR 001 à 013 » dans `AGENTS.local.md`, écart `db:check` dans `strategie.md` ; `AGENTS.md` réassemblé.
