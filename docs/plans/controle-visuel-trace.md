---
validated: yes
track: chore
---
# Plan — Chore controle-visuel-trace

Branch: `chore/controle-visuel-trace`

## Goal
Inscrire dans `.claude/rules/tests/strategie.md` le contrôle visuel et le test humain de la leçon ST-05, avec la trace de la première passe (accueil, 18/12/2026).

## Done when
- Une section « Contrôle visuel », placée juste avant « Test humain », dit :
  - quand : à chaque story avec écran, une fois, avant la revue ;
  - comment : l'agent ouvre l'écran avec Playwright (`UI check: browser via playwright`), une capture par thème et par format : clair et sombre × bureau (1440 × 900) et mobile (390 × 844), soit 4 captures par écran ;
  - où : `.ztp/evidence/<id>/` (ignoré par git) ; la liste des défauts et leur sort va dans `docs/verif/<id>.md` ;
  - quoi : ce qui est cassé (texte coupé, débordement horizontal, bouton hors écran, contraste illisible, erreur dans la console) ; rien n'est mesuré (règle du design system) ;
  - dire ce qui n'a pas pu être vu ;
  - `toHaveScreenshot()` n'est pas utilisé tant que les écrans bougent.
- Une trace datée de la première passe : page d'accueil, 4 captures, HTTP 200, aucun débordement ni erreur console ; défauts : pas de bouton de bascule clair/sombre et police Geist chargée mais Arial imposé par `globals.css`, tous deux renvoyés au design system.
- « Test humain » précise : quel écran (chaque écran nouveau ou modifié par la story), quand (après la revue, avant le merge), ce que Laurent vérifie (sens du parcours, textes, action attendue évidente, clair et sombre).
- La ligne 13 de « Règles à protéger » renvoie à la section « Contrôle visuel ».
- Le spec E2E sur un effet reste prévu en s01 (connexion) et le scénario « enregistrement cassé → rouge » en s02 : une ligne le dit dans la section E2E existante ou dans « Contrôle visuel ».
- Rien d'autre ne change dans le fichier.

## Files
- `.claude/rules/tests/strategie.md`
- `docs/plans/controle-visuel-trace.md`

## Escalation check
- Code produit qui change un comportement : non. Migration : non. Autorisation : non.
- Contrat d'API : non. Règle métier : non. Dépendance : non.

## Verification
- `git diff main -- .claude/rules/tests/strategie.md` : seules les lignes visées changent, aucune ligne supprimée hors de la ligne 13 et de « Test humain ».
- Les hooks pre-commit et pre-push tournent comme d'habitude.

## Tasks (ordered)
1. [x] Ajouter la section « Contrôle visuel » et sa trace.
2. [x] Préciser « Test humain » et le renvoi de la ligne 13.
