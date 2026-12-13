---
validated: yes
track: chore
---
# Plan — Chore conventions-ag99

Branch: `chore/conventions-ag99`

## Goal
Écrire les décisions prises par Laurent le 2026-12-13 lors de l'interview des pistes de la leçon AG-99 (conventions, deux ADR, index des rules), sans code, sans dépendance, sans nouvelle rule.

## Done when
- `AGENTS.local.md`, « Project conventions », porte les 9 décisions, chacune en une à trois lignes impératives, rangées dans les sections existantes ou dans deux nouvelles sections « Vue et routes » et « Intégrations et utilitaires » :
  1. helpers : `src/lib/`, à plat, un fichier par sujet (`src/lib/format-date.ts`) ;
  2. formulaires : `<form>` HTML relié à une Server Action, erreurs affichées avec `useActionState`, pas de bibliothèque de formulaire ;
  3. validation : `zod` (ADR 012), un schéma par domaine fonctionnel `src/server/services/<domaine>.schema.ts`, validé dans le service, erreur rendue en résultat typé en français ; l'unicité reste une contrainte SQL ;
  4. logger : `pino` (ADR 013), une seule instance dans `src/lib/logger.ts`, niveaux info/warn/error, toute exception tracée en error, champs sensibles masqués (`redact`), jamais de secret dans un log ; réglage Next à vérifier par la première story qui l'installe ;
  5. cache : aucun par défaut, la Server Action rafraîchit la page concernée après une modification, un cache seulement sur une lenteur mesurée et écrite dans le plan ;
  6. routes : groupes `src/app/(public)/` et `src/app/(app)/`, adresses en français en kebab-case (`/domaines`, `/mot-de-passe-oublie`), `proxy.ts` redirige vers `/connexion` sans session, le service revérifie utilisateur et droits ; lecture depuis le composant serveur via un service, modification par Server Action, Route Handlers réservés aux webhooks, pas de `fetch` navigateur vers notre serveur (sauf temps réel s24, qui écoute Supabase) ;
  7. nommage : code en anglais, interface en français ; fichiers kebab-case, composants PascalCase, fonctions et variables camelCase (verbe pour une fonction), Server Actions suffixées `Action`, tables et colonnes snake_case, tables au pluriel ;
  8. singleton : une instance unique pour le logger et le client admin ; le client `server` est recréé à chaque requête (il porte la session) ;
  9. adapters : un fichier par service externe `src/server/integrations/<service>.ts` (smartlead, resend), seul à connaître son API, remplacé par un faux dans les tests ; une clé absente désactive la fonction (convention existante).
- `AGENTS.md` réassemblé par `install.sh` (dossier `CLAUDE-ULTRA/TOOLS/zero-to-prod/`), sans autre fichier modifié.
- `docs/decisions/012-validation-zod.md` et `docs/decisions/013-logger-pino.md` au format `templates/adr.md`, Scope: framing, chacun avec au moins deux options écartées et leur raison (012 : vérifications à la main, react-hook-form côté client ; 013 : helper maison sur la console, `console.log` brut). Statut accepted, date 2026-12-13, mention « dépendance ajoutée par la première story qui l'utilise ».
- `docs/architecture.md`, tableau des décisions : deux lignes ajoutées (validation → 012, logs → 013).
- `.claude/RULES-INDEX.md` (hors de `.claude/rules/` pour ne pas être chargé à chaque session) : un tableau des rules (supabase, tests : fichier, chemins, ce qu'elle couvre, quand la lire), puis un tableau des pistes AG-99 (structure, flux, qualité, patterns : 16 pistes) avec leur état — `rule`, `convention (AGENTS.local.md, section)`, `non concerné` ou `module Design system` — et la phrase : « Les rules par couche s'écrivent quand une couche a son premier vrai fichier (ancre), à commencer par s02-manage-domains. »

## Files
`AGENTS.local.md`, `AGENTS.md` (réassemblé, jamais édité à la main), `docs/decisions/012-validation-zod.md`, `docs/decisions/013-logger-pino.md`, `docs/architecture.md`, `.claude/RULES-INDEX.md`, `docs/plans/conventions-ag99.md`.

## Escalation check
- Code produit qui change de comportement : non. Migration : non. Autorisation : non. Contrat d'API : non. Règle métier : non. Dépendance ajoutée : non (zod et pino seulement décidés, installés par une story).

## Verification
Une fois chacune : relecture des 9 décisions face à la liste ci-dessus ; `pnpm format:check` ; `bash <zero-to-prod>/install.sh --check` ne signale ni rule absente de l'index ni ligne d'index sans fichier ; `git status` ne montre que les fichiers listés ; le commit passe par les hooks git (aucun `--no-verify`).

## Tasks (ordered)
1. [x] Écrire les 9 décisions dans `AGENTS.local.md`.
2. [x] Écrire les ADR 012 et 013, et ajouter leurs lignes dans `docs/architecture.md`.
3. [x] Écrire `.claude/RULES-INDEX.md`.
4. [x] Réassembler `AGENTS.md` avec `install.sh`, lancer la vérification, écrire `docs/verif/conventions-ag99.md`, commiter `docs: conventions et ADR issus des pistes AG-99`.
