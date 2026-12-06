# Stories Review — crm-affiliation

> Revue de `docs/stories.md` contre `docs/prd.md` par un relecteur qui ne l'a pas écrit. Pas d'intent lié. Chaque problème est classé critical, major ou minor.

Sources relues : `docs/prd.md` et `docs/stories.md` au commit f8e85eb sur main. C'est le cadrage initial : `docs/intents/` n'est pas utilisé et les 16 stories ont toutes `Source: docs/prd.md`. Aucune source inaccessible ni en brouillon.

## Perimeter coverage
| Feature du PRD | Couverte par | OK? |
|---|---|---|
| Connexion et déconnexion par email et mot de passe (AuthN) | s01-admin-sign-in, et s03 AC2 pour les invités | ✅ |
| Invitation par email et mot de passe oublié | s03-invite-users, s04-password-reset | ✅ (voir le major 1 sur s03) |
| 3 rôles aux droits différents (AuthZ) | s05-domain-admin-users, complétée par s07 AC6, s12 AC5, s14 AC3, s15 AC4 | ✅ |
| Cloisonnement multi-tenant | s06-domain-isolation, plus s07 AC4, s13 AC5, s08 AC4, s16 AC4 | ✅ |
| Gestion des domaines (créer, renommer) | s02-manage-domains | ✅ |
| Gestion des users par l'admin de domaine (inviter, désactiver) | s05-domain-admin-users | ✅ |
| Import CSV → liste, doublons par domaine, rattachement, même email dans deux domaines | s07-import-csv | ✅ |
| Vérification de l'existence des emails par un service externe | s09-verify-emails | ✅ |
| Statut de validité déduit automatiquement de la vérification | s09-verify-emails (AC1, AC4) | ✅ |
| Tags : créer, renommer, modifier, supprimer, poser sur les listes et sur les emails | s10-manage-tags, s11-tag-contacts | ✅ |
| Import CSV de mise à jour (statut ou tags) | s12-csv-update-import | ✅ |
| Webhooks Smartlead → statut « utilisé » | s13-smartlead-webhook | ✅ |
| Journal des webhooks (traité, ignoré, refusé), consulté par l'admin central | s14-webhook-log | ✅ |
| Envoi de contacts vers une campagne Smartlead | s15-smartlead-push | ✅ |
| Dashboard de compteurs (par domaine, validité, utilisés ou non ; vue globale ou vue domaine) | s16-dashboard | ✅ |
| Liste des contacts filtrable par domaine, liste, tag et statut | s08-contacts-list, plus s11 AC3 pour le tag | ✅ |

Les critères de réussite 2, 3 et 4 du PRD sont aussi portés : s07 + s09, s13 + s16 AC3, s06 AC4.

- [x] Chaque feature du tableau « In scope (core loop) » est livrée par au moins une story
- [x] Chaque intent lié est accepté et couvert : sans objet, aucun intent

## Scope
- [x] Toute modification d'une exclusion du PRD a une décision approuvée dans un intent : aucune exclusion n'est modifiée
- [x] Aucune story ne sort du périmètre. Vérifié : pas d'export CSV, pas de saisie manuelle de contact, pas d'édition du statut à la main (s11 et s12), pas de suppression de domaine, pas d'inscription publique, pas d'envoi d'emails, pas d'autre source de webhooks. Certaines règles métier ajoutées sont des hypothèses que le PRD ne tranche pas (voir les minors).

## Story quality
- [ ] Chaque story est une tranche livrable de bout en bout, pas une couche technique. Aucune couche technique, mais s03 livrée seule en production ouvre un trou de droits (major 2).
- [ ] Chaque critère d'acceptation peut devenir un test. Exceptions : s10 AC4, s09 AC4, s14 AC1 (voir plus bas).
- [x] Les notes agentiques sont présentes et utiles
- [x] La complexité est notée, aucun 5, chaque 4 énonce son risque (s05, s06, s09, s13, s15)

## The list as a whole
- [ ] Ordre de dépendances exécutable : pas de cycle, et tous les liens déclarés pointent vers une story antérieure. En revanche, deux références avancent : s10 AC4 vers s11, et la note de s04 vers s05.
- [x] Ids bien formés, uniques et stables (s01 à s16)
- [x] Pas de chevauchement réel. s05 AC3 (refus d'actions entre domaines) et s06 AC2 (refus de lecture entre domaines) se touchent mais restent distincts.

## Findings
- major — s03-invite-users — L'invitation peut finir en impasse. AC3 refuse un lien expiré, AC4 refuse de réinviter un email déjà associé à un utilisateur (y compris à l'état `invité`), et aucun critère ne permet de renvoyer l'invitation. La suppression d'utilisateur n'existe pas non plus. Un invité dont le lien expire ne peut donc jamais rejoindre l'outil. Correctif à prévoir : un AC « renvoyer l'invitation d'un utilisateur à l'état `invité` », ou une exception dans AC4.
- major — s03-invite-users (ordre s03 → s05/s06) — Chaque story part en production, et s03 crée des comptes de domaine actifs alors qu'aucune règle de droits n'existe avant s05 et s06. Entre ces livraisons, un user de domaine connecté peut accéder aux écrans de l'admin central : inviter n'importe qui, y compris un admin de domaine, ou créer et renommer des domaines (s02, s03). Correctif à prévoir : un AC dans s03 qui réserve explicitement ces écrans et actions à l'admin central, refusés côté serveur. s05 viendra ensuite déléguer une partie aux admins de domaine.
- major — s10-manage-tags — AC4 s'appuie sur une story qui arrive plus tard : « supprimer un tag le retire de tous les contacts ». Or la pose de tags sur les contacts n'arrive qu'en s11. Dans s10, on ne peut tester ce critère qu'en injectant des données directement en base, et la note demande de préparer un modèle que s10 n'utilise pas. Correctif à prévoir : limiter AC4 de s10 aux listes, et ajouter à s11 un AC « supprimer un tag le retire des contacts ».
- minor — s04-password-reset / s05-domain-admin-users — La note de s04 renvoie à s05 (« un désactivé ne doit pas réactiver son accès par la réinitialisation, à vérifier quand s05 est livrée »), mais aucun AC de s05 ne reprend ce cas. À ajouter dans s05 : un user désactivé qui réinitialise son mot de passe ne peut toujours pas se connecter.
- minor — s05-domain-admin-users — Que l'admin central puisse désactiver n'importe quel utilisateur, y compris un admin de domaine, n'apparaît que dans une note. Aucun AC ne le couvre, alors que c'est le seul moyen de désactiver un admin de domaine.
- minor — s05-domain-admin-users — La story regroupe deux features du PRD notées 4 chacune (les 3 rôles et la délégation à l'admin de domaine) avec une complexité de 4. C'est acceptable, mais la note de risque devrait dire que la matrice des droits pour les trois rôles est posée ici.
- minor — s09-verify-emails — La première moitié d'AC4 (« la correspondance est définie à un seul endroit ») décrit l'organisation du code, pas un comportement. Elle ne se teste pas. Seule la seconde moitié (chaque résultat possible du service a un statut) peut devenir un test.
- minor — s14-webhook-log — Contradiction entre AC1 et la note. AC1 demande d'enregistrer le domaine et l'email pour tous les webhooks, y compris `refusé`. La note interdit de tirer ces valeurs d'un message non vérifié, ou demande de les marquer comme non vérifiées. Il faut une seule règle pour que le test soit écrit sans ambiguïté.
- minor — s12-csv-update-import — Pour le PRD, l'import de mise à jour corrige « le statut ». La story ne vise que le statut de validité, sans dire que le statut d'usage est exclu. À écrire noir sur blanc.
- minor — s07, s15 (hypothèses) — Deux règles métier ne viennent pas du PRD et attendent une décision humaine, pas celle de cette revue : l'import réservé aux admins, user de domaine exclu (s07 AC6, s12 AC5), et l'envoi vers Smartlead réservé aux admins et limité aux contacts `valide` (s15 AC2, AC4). Les hypothèses de s10 (tags par domaine) et de s14 (journal réservé à l'admin central) suivent bien le PRD.
- minor — s15-smartlead-push — La dépendance à s13 n'est pas justifiée, l'envoi n'a pas besoin du webhook. Elle ne bloque rien, mais elle retarde inutilement la story.

## Verdict
Pas de trou de couverture ni de sortie de périmètre. Il reste trois majors, tous corrigeables par une simple modification du markdown : deux dans s03, un dans s10. Je recommande de les corriger avant `/ztp-architect`, parce qu'ils se propageraient dans la recherche, le plan et les tests de chaque story concernée. La règle mécanique ne bloque que sur un critical. Le « no » ci-dessous est donc un choix de ma part, pas une obligation, et c'est à l'humain d'en décider.

Max severity: major
Stories ready: no
