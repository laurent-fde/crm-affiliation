# Revue des stories — crm-affiliation

> Revue en contexte neuf de `docs/stories.md` (arbre de travail), comparé à `docs/prd.md`. Aucun intent lié. Chaque problème est classé critical, major ou minor.

Sources relues :
- `docs/prd.md` au commit 68dbfe1 (25 features dans le périmètre).
- `docs/stories.md` : commit f9df2c6 plus les corrections faites après la revue 9bcc944 (25 stories, s01 à s25). Le relecteur n'a pas d'outil shell : il a relu le contenu entier et vérifié chaque correction annoncée.
- `docs/reviews/stories.md` (revue précédente, commit 9bcc944), pour suivre les points déjà signalés.
- `templates/stories-review-checklist.md`.
- Intents : aucun. `docs/intents/` n'existe pas, et toutes les stories indiquent `Source: docs/prd.md`.

## Couverture du périmètre
| Feature du PRD | Couverte par | OK ? |
|---|---|---|
| Connexion et déconnexion (AuthN) | s01 (et s03 AC2 pour les invités) | ✅ |
| Invitation par email et mot de passe oublié | s03, s04 | ✅ |
| 3 rôles (AuthZ) | s03 AC6, s05, puis la matrice des droits complétée par s07, s12, s14, s15, s17, s19, s21, s22 | ✅ |
| Cloisonnement multi-tenant | s06, plus des critères d'isolation dans chaque story | ✅ |
| Gestion des domaines, code fixe | s02 | ✅ |
| Gestion des users par l'admin de domaine | s05 | ✅ |
| Import CSV et élimination des doublons par domaine | s07 | ✅ |
| Vérification par un service externe | s09 | ✅ |
| Statut de validité déduit de la vérification | s09 AC1, AC4 | ✅ |
| Tags (cycle complet, sur les listes et sur les emails) | s10, s11 | ✅ |
| Import CSV de mise à jour | s12 | ✅ |
| Webhooks Smartlead qui passent un contact à « utilisé » | s13 | ✅ |
| Journal des webhooks | s14 (complété par s18 AC4 et s21 AC5) | ✅ |
| Envoi vers Smartlead, désactivé sans clé | s15, s17 AC4 | ✅ |
| Dashboard de compteurs | s16 (et s18 AC5) | ✅ |
| Liste des contacts filtrable (domaine, liste, tag, statut) | s08, s11 AC3 | ✅ |
| Configuration Smartlead par domaine | s17 | ✅ |
| Retour des statistiques Smartlead | s18 | ✅ |
| Campagnes Smartlead dans le CRM (préfixe, campagnes non rattachées) | s19 | ✅ |
| Historique des échanges sur la fiche contact | s20 | ✅ |
| Webhooks d'une source générique | s21 | ✅ |
| Liste de suppression par domaine, synchronisée avec Smartlead | s22 | ✅ |
| Gros imports CSV en arrière-plan | s23 | ✅ |
| Dashboard en temps réel | s24 | ✅ |
| Historique hebdomadaire des compteurs | s25 | ✅ |

- [x] Chaque feature du tableau « In scope (core loop) » est livrée par au moins une story : 25 sur 25.
- [x] Intents : sans objet, aucun n'est lié.

## Périmètre
- [x] Aucune exclusion du PRD n'est modifiée :
  - pas d'envoi d'emails (s20 est en lecture seule) ;
  - pas d'export CSV ;
  - pas de saisie manuelle de contact ;
  - pas d'édition de statut à la main (s11, s12) ;
  - pas de connecteur dédié (s21 passe par la source générique) ;
  - pas de suppression de domaine ;
  - Smartlead est configuré par l'admin central seul (s17) ;
  - pas de rapport avancé (s25 se limite à l'historique hebdomadaire).
- [x] Aucune story ne sort du périmètre.

## Qualité des stories
- [x] Chaque story est une tranche livrable de bout en bout. Aucune n'est une couche technique.
- [x] Chaque critère peut devenir un test. Il reste des ambiguïtés, listées en minor.
- [x] Les notes pour l'agent sont présentes et utiles. Les renvois signalés la dernière fois sont corrigés.
- [x] Toutes les stories ont une complexité, et aucune n'est à 5. Les 11 stories à 4 indiquent leur risque : s05, s06, s09, s13, s15, s18, s19, s21, s22, s23, s24.

## La liste dans son ensemble
- [x] L'ordre des dépendances s'exécute de haut en bas. Il n'y a aucun cycle, et chaque dépendance déclarée pointe vers une story plus ancienne. Les renvois vers des stories futures sont de simples notes (par exemple s04 vers s05 AC6, s08 vers s10 et s11, s15 vers s17), pas des dépendances.
- [x] Les ids s01 à s25 respectent le format `s<number>-<slug>` et sont uniques.
- [x] Aucun recouvrement :
  - s10 AC4 et s11 AC4 se partagent explicitement la suppression d'un tag, côté listes et côté contacts ;
  - s15 AC5 et s19 AC7 se relaient sur le choix de campagne : la règle de s15 vaut jusqu'à s19, celle de s19 ensuite.

## Suivi de la revue précédente
- **Le major s15/s19 (fuite de campagnes entre domaines) est résolu.**
  - s15 AC5 limite ce qu'un admin de domaine se voit proposer, et ce qu'il peut alimenter, aux campagnes préfixées par le code de son domaine. Le serveur refuse les autres campagnes. Cette règle couvre aussi la période où une seule clé dans `.env.local` sert tous les domaines.
  - s19 AC7 remplace ensuite cette règle par le rattachement de AC2 et AC3 :
    - les campagnes non rattachées ne sont plus proposées aux admins de domaine ;
    - pour un compte qui sert un seul domaine, toutes ses campagnes reviennent à ce domaine.
  - La transition est explicite et ne crée aucune dépendance vers une story plus récente.
  - Il reste un point de format sur le préfixe, classé minor ci-dessous.
- Résolu : le compteur « utilisés » est défini. s18 AC5 l'étend à `a répondu`, `bounce à l'envoi` et `désinscrit`.
- Résolus : les renvois périmés.
  - s05 cite maintenant s14, s17, s19, s21 et s22 dans la matrice des droits.
  - s06 couvre s07 à s25.
  - s12 cite s13, s18 et s21.
  - Le vocabulaire cite s21.
  - La note de s16 renvoie maintenant à s25 pour l'historique.
- Toujours ouverts (minor, sans changement depuis la revue précédente) : s13, s03 à s06, s22, s12, s10, s17, s19 (détection d'un compte partagé), s25, s23/s24, s05. Ils sont repris ci-dessous.

## Problèmes trouvés
- **minor — s15 AC5 / s19 AC2 (nouveau)** — Le format du préfixe n'est pas fixé, ce qui laisse un risque de fuite entre domaines par préfixe.
  - Le texte dit « le nom commence par le code de son domaine ». Les exemples, eux, utilisent des crochets (`[AWN] …`).
  - Un code fait de 2 à 8 caractères (s02), donc `AW` et `AWN` peuvent coexister. Si la règle est appliquée sans délimiteur, l'admin de `AW` voit et alimente les campagnes `AWN …`.
  - Correction attendue : écrire le format exact dans s15 AC5 et s19 AC2, par exemple « le nom commence exactement par `[CODE]` », et ajouter un cas de test avec deux codes dont l'un est le début de l'autre.
  - À corriger au plus tard avant la recherche de s15.
- **minor — s15 AC5 (nouveau, transitoire)** — Entre s15 et s19, pour un compte qui sert un seul domaine, l'admin de ce domaine ne voit aucune campagne sans préfixe. C'est acceptable comme période de transition, mais il faut l'écrire dans les notes de s15.
- **minor — s13-smartlead-webhook** — Aucun critère ne dit comment l'admin central obtient l'adresse et le secret du webhook de chaque domaine pour les déclarer dans Smartlead. s21 AC1 le prévoit pour la source générique, pas s13.
- **minor — s03 à s06 (ordre)** — Après la mise en production de s03, des membres de domaine peuvent se connecter avant que l'isolation de s06 soit livrée. À noter dans s03 : ne pas inviter de vrais utilisateurs avant s06.
- **minor — s22-suppression-list** — Trois points restent flous :
  - seul le `bounce à l'envoi` est retenu, pas le `bounce` de validité, sans que ce choix soit écrit ;
  - rien ne dit ce que deviennent les contacts déjà `désinscrit` ou `bounce à l'envoi` avant la livraison de s22 (rattrapage ?) ;
  - AC6 ne dit pas explicitement que le user de domaine n'a pas accès, ni que le serveur refuse.
- **minor — s12-csv-update-import** — La note « un statut corrigé à la main n'est pas écrasé par une vérification » n'a pas de critère. Cas non couvert : un contact `à vérifier` corrigé par CSV pendant qu'une vérification par lots est en cours. On ne sait pas non plus si le CSV peut remettre un contact à `à vérifier`.
- **minor — s10-manage-tags** — AC3 ne couvre pas un renommage vers un nom vide ou déjà utilisé dans le domaine.
- **minor — s17-smartlead-config** — Rien sur le remplacement ou le retrait d'une clé déjà enregistrée. Rien non plus sur le passage depuis la clé unique de `.env.local` : l'envoi est coupé pour chaque domaine tant que sa clé n'est pas saisie.
- **minor — s19-smartlead-campaigns** — La détection d'un « compte partagé » repose sans doute sur une même clé saisie pour plusieurs domaines. Si deux clés différentes ouvrent le même compte, la détection échoue. À écrire dans les notes et à vérifier en recherche.
- **minor — s25-counter-history** — AC3 ne dit pas à quelle semaine est attribué l'instantané enregistré en rattrapage, ni avec quelles valeurs.
- **minor — s24 (complexité)** — L'échelle du PRD classe le temps réel en 5, mais le PRD note cette feature à 4 et s24 reprend ce 4. C'est cohérent avec la décision du porteur, et le risque est décrit.
- **minor — s05-domain-admin-users** — La story porte deux features du PRD notées 4. Le risque est décrit. Un découpage reste possible si la recherche montre que la matrice des droits dépasse une story.

## Verdict
Le périmètre est entièrement couvert (25 sur 25). Aucune exclusion du PRD n'est touchée, et l'ordre des dépendances s'exécute de haut en bas. Le major précédent (fuite de campagnes entre domaines dans s15/s19) est résolu par s15 AC5 et s19 AC7. Il ne reste que des minors : ce sont des corrections de texte. La plus utile est de fixer le format exact du préfixe de campagne (`[CODE]`) avant la recherche de s15.

Max severity: minor
Stories ready: yes
