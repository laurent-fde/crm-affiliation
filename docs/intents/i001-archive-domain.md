---
id: i001-archive-domain
validated: yes
source: repo
author: Laurent Fassert
validated-by: Laurent Fassert
validated-at: 2026-12-17T17:37:03Z
---
# Intent — Archiver un domaine

## Problem
Aujourd'hui, un domaine créé ne peut plus disparaître de la liste : un domaine abandonné (activité arrêtée, test, faute de frappe) reste visible pour toujours. Et le CRUD de référence que les agents copieront n'a pas d'exemple de suppression : chaque futur projet devra l'inventer.

## Expected outcome
Un domaine archivé disparaît de la liste par défaut et de tous les choix de domaine, mais ses données restent en base. Il reste consultable via un filtre « archivés » et peut être restauré.
Signal de succès : un domaine archivé n'apparaît plus, et sa restauration le rend à l'identique, sans perte.

## Affected users
- Admin central : archive et restaure n'importe quel domaine.
- Admin de domaine : peut archiver son propre domaine, pas le restaurer.
- Admins et users d'un domaine archivé : n'y ont plus aucun accès (lecture comprise) tant qu'il est archivé ; l'accès revient à la restauration.

## Constraints
- Suppression douce : aucune donnée effacée, aucune migration destructrice.
- Le nom et le code d'un domaine archivé restent réservés : impossible de créer un domaine avec les mêmes, donc aucun conflit à la restauration.
- La coupure d'accès est portée par la base (RLS), pas seulement par le code.
- Dépend de s02-manage-domains.

## Open questions
- Non bloquante, reportée : le sort des campagnes Smartlead d'un domaine archivé, à traiter avec s19.

## Scope decisions
Le PRD exclut « Suppression de domaines » (section Out of scope). Cette exclusion est levée pour la seule suppression douce (archivage et restauration) ; la suppression définitive d'un domaine reste exclue. La note de s02-manage-domains est ajustée dans le même sens. Le texte du PRD reste inchangé : cette décision le complète.

## Origin
Demande de Laurent du 2026-12-17 : objectif software factory, un CRUD de référence complet (avec le « D ») pour le template.

## Stories
s26-archive-domain, s27-archived-domain-access
