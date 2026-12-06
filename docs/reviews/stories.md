# Revue des stories — crm-affiliation

> Revue en contexte neuf de `docs/stories.md`, comparé à `docs/prd.md`. Aucun intent lié. Chaque problème est classé : critical / major / minor.

Sources relues :
- `docs/prd.md` au commit 68dbfe1 (périmètre de 25 features).
- `docs/stories.md` au commit f9df2c6 (25 stories, s01 à s25).
- `templates/stories-review-checklist.md`.
- Aucun intent : `docs/intents/` n'existe pas, et toutes les stories indiquent `Source: docs/prd.md`. Le relecteur n'a pas d'outil shell : les numéros de commit sont ceux du brief, l'arbre de travail étant propre.

## Couverture du périmètre
| Feature du PRD | Couverte par | OK ? |
|---|---|---|
| Connexion et déconnexion (AuthN) | s01 (+ connexion des invités en s03 AC2) | ✅ |
| Invitation par email et mot de passe oublié | s03, s04 | ✅ |
| 3 rôles (AuthZ) | s03 AC6, s05 (puis complétés par s07, s12, s14, s15, s17…) | ✅ |
| Cloisonnement multi-tenant | s06 (+ critères d'isolation dans chaque story) | ✅ |
| Gestion des domaines + code fixe | s02 | ✅ |
| Gestion des users par l'admin de domaine | s05 | ✅ |
| Import CSV + élimination des doublons par domaine | s07 | ✅ |
| Vérification par un service externe | s09 | ✅ |
| Statut de validité déduit de la vérification | s09 AC1, AC4 | ✅ |
| Tags (cycle complet, sur les listes et sur les emails) | s10, s11 | ✅ |
| Import CSV de mise à jour | s12 | ✅ |
| Webhooks Smartlead → statut « utilisé » | s13 | ✅ |
| Journal des webhooks | s14 (+ s18 AC4, s21 AC5) | ✅ |
| Envoi vers Smartlead, désactivé sans clé | s15 + s17 AC4 | ✅ |
| Dashboard de compteurs | s16 | ✅ |
| Liste des contacts filtrable (domaine, liste, tag, statut) | s08 + s11 AC3 | ✅ |
| Configuration Smartlead par domaine | s17 | ✅ |
| Retour des statistiques Smartlead (réponses, bounces, désinscriptions) | s18 | ✅ |
| Campagnes Smartlead dans le CRM (rattachement par préfixe, campagnes non rattachées) | s19 | ✅ |
| Historique des échanges sur la fiche contact | s20 | ✅ |
| Webhooks d'une source générique | s21 | ✅ |
| Liste de suppression par domaine, synchronisée avec Smartlead | s22 | ✅ |
| Gros imports CSV en arrière-plan | s23 | ✅ |
| Dashboard en temps réel | s24 | ✅ |
| Historique hebdomadaire des compteurs | s25 | ✅ |

- [x] Chaque feature du tableau « In scope (core loop) » est livrée par au moins une story (25 sur 25).
- [x] Sans objet : aucun intent lié.

## Périmètre
- [x] Aucune exclusion du PRD n'est modifiée : pas d'envoi d'emails (s20 en lecture seule), pas d'export CSV, pas de saisie manuelle de contact, pas d'édition de statut à la main (s11), pas de connecteur dédié (s21 passe par la source générique), pas de suppression de domaine, et Smartlead est configuré uniquement par l'admin central (s17).
- [x] Aucune story ne sort du périmètre.

## Qualité des stories
- [x] Chaque story est une tranche livrable de bout en bout. Aucune n'est une couche technique.
- [x] Chaque critère d'acceptation peut devenir un test. Il reste quelques ambiguïtés, listées en minor.
- [x] Les notes pour l'agent sont présentes et utiles. Certains renvois sont devenus faux depuis l'ajout de s17 à s25 (minor).
- [x] Toutes les stories ont une complexité. Aucune n'est à 5. Les 11 stories à 4 indiquent leur risque : s05, s06, s09, s13, s15, s18, s19, s21, s22, s23, s24.

## La liste dans son ensemble
- [x] L'ordre des dépendances s'exécute de haut en bas : aucun cycle, et chaque dépendance déclarée pointe vers une story plus ancienne.
- [x] Les ids s01 à s25 respectent le format `s<number>-<slug>` et sont uniques.
- [ ] Un recouvrement entre stories n'est pas traité : le choix de campagne dans s15 face au rattachement des campagnes dans s19 (voir le major ci-dessous).

## Problèmes trouvés
- **major — s15-smartlead-push (avec s17 et s19)** — Fuite entre domaines par le choix de campagne.
  - Le problème : AC1 laisse un admin « choisir une campagne Smartlead », sans dire lesquelles lui sont proposées. Jusqu'à s17, une seule clé dans `.env.local` sert tous les domaines. Ensuite, s17 AC3 permet de partager un compte entre plusieurs domaines. Dans les deux cas, un admin du domaine A voit, et peut alimenter, les campagnes du domaine B ou les campagnes non rattachées.
  - Ce que ça contredit : le cloisonnement du PRD, le vocabulaire (« campagnes appartiennent à un domaine ») et s19 AC3/AC4.
  - Ce qui manque : aucune story ne dit qu'après s19, le choix de campagne de s15 se limite aux campagnes rattachées au domaine.
  - Correction attendue : un critère dans s19, ou dans s15 avec le comportement transitoire précisé, du type « un admin de domaine ne peut choisir et alimenter que les campagnes rattachées à son domaine ; le serveur refuse les autres ».
- **minor — s13-smartlead-webhook** — Aucun critère ne dit comment l'admin central obtient l'adresse et le secret du webhook de chaque domaine, pour les déclarer dans Smartlead. s21 AC1 le prévoit pour la source générique. Sans cela, AC2 (authentification) n'est pas exploitable en production, sauf procédure documentée à part.
- **minor — s03 à s06 (ordre)** — Après la mise en production de s03, des membres de domaine peuvent se connecter avant que l'isolation (s06) soit livrée. Ce n'est pas un renvoi vers une story future, mais une fenêtre où les domaines et les utilisateurs d'autres domaines peuvent être visibles. À noter dans s03 : ne pas inviter de vrais utilisateurs avant s06, ou réordonner.
- **minor — s06, s05, s12, vocabulaire** — Ces renvois datent d'avant l'ajout de s17 à s25 et ne sont plus justes :
  - s06 : « les stories s07 à s16 ajoutent des données de domaine ». s17 à s25 en ajoutent aussi : clés, campagnes, sources génériques, liste de suppression, tâches d'import, instantanés.
  - s05 : la liste des stories qui complètent la matrice des droits omet s14, s17, s19, s21 et s22.
  - s12 : « le statut d'usage ne change que par les webhooks Smartlead (s13) ». Il change aussi par s18 et s21.
  - Vocabulaire, statut d'usage : s21 n'est pas citée.
- **minor — s16-dashboard** — La note dit « pas de graphiques dans le temps (hors périmètre) ». C'est faux depuis s25, qui est dans le périmètre. Reformuler en « pas dans cette story ».
- **minor — s16 / s18 AC5** — Après s18, on ne sait pas si le compteur « utilisés » de s16 AC3 compte aussi les contacts `a répondu`, `bounce à l'envoi` et `désinscrit`. AC5 dit seulement que les nouveaux statuts sont « comptés ». Il faut trancher pour que le test soit sans ambiguïté.
- **minor — s22-suppression-list** — Trois points flous :
  - Le PRD dit « désinscrit ou en bounce ». La story ne retient que le `bounce à l'envoi` (statut d'usage), pas le `bounce` de validité. C'est défendable, puisque s15 AC2 exclut déjà les contacts non valides, mais à écrire noir sur blanc.
  - On ne sait pas ce que deviennent les contacts déjà `désinscrit` ou `bounce à l'envoi` avant la livraison de s22 (rattrapage ?).
  - AC6 ne dit pas si un user de domaine a accès à la liste de suppression.
- **minor — s12-csv-update-import** — La note « un statut corrigé à la main ne doit pas être écrasé par une nouvelle vérification » n'a pas de critère. Cas non couvert : un contact encore `à vérifier`, corrigé par CSV pendant qu'une vérification par lots est en cours. On ne sait pas non plus si le CSV peut remettre un contact à `à vérifier`, ce qui relancerait la vérification.
- **minor — s10-manage-tags** — AC3 ne précise pas le cas d'un renommage vers un nom vide ou déjà utilisé dans le domaine. AC2 ne couvre que la création.
- **minor — s17-smartlead-config** — Rien sur le remplacement ou le retrait d'une clé déjà enregistrée. Rien non plus sur la transition depuis la clé unique de `.env.local` : après s17, l'envoi est coupé pour chaque domaine tant que l'admin central n'a pas saisi sa clé.
- **minor — s19-smartlead-campaigns** — « Compte partagé » est probablement détecté par une même clé saisie sur plusieurs domaines. Si deux clés différentes peuvent ouvrir le même compte, la détection échoue. À vérifier en recherche ; à écrire dans les notes.
- **minor — s25-counter-history** — AC3 (rattrapage d'une semaine manquée) ne dit pas à quelle semaine l'instantané enregistré au passage suivant est attribué, ni avec quelles valeurs.
- **minor — s23, s24 (complexité)** — L'échelle du PRD classe le temps réel en 5 (« 5 real-time »). Le PRD note pourtant le dashboard temps réel à 4, et s24 reprend ce 4. C'est cohérent avec la décision du porteur, mais à confirmer consciemment. Le risque est bien décrit.
- **minor — s05-domain-admin-users** — La story porte deux features du PRD notées 4 (les rôles et la délégation). Le risque est décrit. Un découpage reste à envisager si la recherche montre que la matrice des droits dépasse une story.

## Verdict
Le périmètre est entièrement couvert (25 features sur 25), aucune exclusion du PRD n'est touchée, et l'ordre des dépendances s'exécute de haut en bas. Le seul problème bloquant pour la qualité est le major de s15/s19 : c'est un trou dans le cloisonnement. Il n'empêche pas de passer à `/ztp-architect`. En revanche, il faut corriger `docs/stories.md` avant la recherche de s15. Les minors sont des corrections de texte.

Max severity: major
Stories ready: yes
