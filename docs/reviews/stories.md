# Stories Review — crm-affiliation

> Revue à froid de `docs/stories.md` par rapport à `docs/prd.md` et aux intents acceptés liés. Chaque problème est classé : critical / major / minor.

Sources relues : `docs/prd.md` et `docs/stories.md` à la révision de `main` au commit fe702e7 (working tree propre, indiqué par l'appelant ; le relecteur n'a pas d'outil shell). Aucun intent n'est lié : le dossier `docs/intents/` n'existe pas, et les 16 stories ont toutes `Source: docs/prd.md`. Le périmètre approuvé est donc le PRD seul.

## Perimeter coverage
| Feature du PRD | Couverte par | OK? |
|---|---|---|
| Connexion et déconnexion email + mot de passe (AuthN) | s01-admin-sign-in (connexion des autres rôles via s03 AC2) | ✅ |
| Invitation par email et mot de passe oublié | s03-invite-users, s04-password-reset | ✅ |
| 3 rôles avec des droits différents (AuthZ) | s03 AC6 (base), s05-domain-admin-users (matrice complète) | ✅ |
| Cloisonnement multi-tenant | s06-domain-isolation, puis repris dans s07, s08, s10, s13, s15, s16 | ✅ |
| Gestion des domaines (créer, renommer) | s02-manage-domains | ✅ |
| Gestion des users par l'admin de domaine (inviter, désactiver) | s05-domain-admin-users | ✅ |
| Import CSV qui crée une liste, doublons par domaine, même email dans plusieurs domaines | s07-import-csv (AC1 à AC5) | ✅ |
| Vérification de l'existence via un service externe | s09-verify-emails | ✅ |
| Statut de validité déduit de la vérification | s09 AC1, AC4 | ✅ |
| Tags : créer, renommer/modifier, supprimer, poser sur listes et emails | s10-manage-tags (listes), s11-tag-contacts (contacts) | ✅ |
| Import CSV de mise à jour (statut, tags) | s12-csv-update-import | ✅ |
| Webhooks Smartlead : passage à « utilisé » | s13-smartlead-webhook | ✅ |
| Journal des webhooks (traité, ignoré, refusé), réservé à l'admin central | s14-webhook-log | ✅ |
| Envoi de contacts vers une campagne Smartlead | s15-smartlead-push | ✅ |
| Dashboard de compteurs (par domaine, par validité, utilisés ou non ; vue globale ou vue domaine) | s16-dashboard | ✅ |
| Liste des contacts filtrable par domaine, liste, tag et statut | s08-contacts-list (domaine, liste, statut), s11 AC3 (tag) | ✅ |

- [x] Chaque feature du tableau « In scope (core loop) » du PRD est livrée par au moins une story (16 sur 16).
- [x] Aucun intent lié. Rien à vérifier côté tracker (Intent source: repo, phase de cadrage initial).

## Scope
- [x] Aucune exclusion du PRD n'est modifiée, donc aucune décision d'intent n'est requise.
- [x] Aucune story ne sort du périmètre. Vérifié exclusion par exclusion :
  - pas d'envoi d'email produit (seuls les emails transactionnels d'invitation et de réinitialisation, prévus par le PRD) ;
  - pas d'autre source de webhook que Smartlead ;
  - pas d'export CSV (s08 le rappelle) ;
  - pas de rôles fins (s05) ;
  - pas d'inscription publique (s01) ;
  - pas de suppression de domaine (s02) ;
  - pas de saisie manuelle de contact ;
  - pas d'édition du statut contact par contact (s11, s12) ;
  - pas de commissions, pas de rapports avancés (s16), pas de multi-entreprise, rien sur le RGPD.

  Plusieurs règles ajoutées sont des précisions métier, pas des retours d'exclusions. Elles sont tracées comme validées par l'admin central le 06/12/2026 :
  - import réservé aux admins (s07 AC6, s12 AC5) ;
  - exclusion des contacts non `valide` à l'envoi (s15 AC2) ;
  - envoi réservé aux admins (s15 AC4).

## Story quality
- [x] Chaque story est une tranche livrable de bout en bout. Aucune couche technique déguisée.
- [ ] Chaque critère d'acceptation peut devenir un test. C'est le cas presque partout, avec quelques ambiguïtés et un conflit de test entre s03 et s05 (voir Findings).
- [x] Notes agentiques présentes et utiles dans les 16 stories (pièges, dépendances externes, simulation des services dans les tests, secrets dans `.env.local`).
- [x] Complexité notée partout. Aucun 5. Les cinq stories notées 4 (s05, s06, s09, s13, s15) énoncent chacune leur risque.

## The list as a whole
- [x] Ordre des dépendances exécutable de s01 à s16 : aucun cycle, toutes les dépendances déclarées pointent vers des stories antérieures. Les mentions de stories ultérieures dans les notes (s04 vers s05, s08 vers s10/s11, s13 vers s14) disent ce qu'il ne faut pas construire. Ce ne sont pas des hypothèses sur du travail futur.
- [x] Ids bien formés (`s<nombre>-<slug>`), uniques et courts : s01 à s16.
- [ ] Pas de chevauchement ni de contradiction entre stories. Il y en a une, entre s03 AC6 et s05 AC1 (voir Findings). Les recouvrements s10 AC4 / s11 AC4 et s05 AC3 / s06 AC2 sont voulus et bien découpés : tags de listes contre tags de contacts, refus d'actions contre isolation des lectures.

## Findings
- **major — s03-invite-users / s05-domain-admin-users — critères contradictoires entre deux stories.**
  - s03 AC6 réserve l'invitation et le renvoi d'invitation à l'admin central, « pour tout autre utilisateur connecté, ces écrans ne sont pas proposés et le serveur refuse l'action ».
  - s05 AC1 autorise ensuite l'admin de domaine à inviter et à renvoyer une invitation dans son domaine.
  - Le test d'acceptation figé de s03 AC6 échouera donc dès la livraison de s05, et s05 devra modifier le test d'une autre story. La note de s03 (« tant que s05 n'est pas livrée ») reconnaît le problème, mais le critère reste écrit comme une règle définitive.
  - À reformuler : soit s03 AC6 vise seulement le user de domaine, plus la création et le renommage de domaine ; soit il dit explicitement que l'admin de domaine est refusé jusqu'à s05.
- **minor — s02-manage-domains — doublon au renommage non couvert.** AC2 refuse un nom vide ou en double à la création seulement. Renommer un domaine avec un nom déjà pris (ou vide) n'a pas de critère, alors que la note pose l'unicité sans tenir compte de la casse.
- **minor — s05-domain-admin-users — admin de domaine face à un autre admin de domaine.** AC3 interdit à un admin de domaine d'inviter un admin de domaine, mais rien ne dit s'il peut désactiver un autre admin de son propre domaine. Le PRD dit « les users de son domaine ». La règle est déductible mais n'est pas testée.
- **minor — s05-domain-admin-users — deux features du PRD notées 4 dans une seule story.** Les 3 rôles et la délégation sont réunis. Le risque est énoncé et le découpage reste acceptable (6 critères, base posée en s03 AC6), mais c'est la story la plus dense de la liste.
- **minor — s07-import-csv — nom de la liste non défini.** AC1 dit « crée une liste nommée » sans préciser d'où vient le nom (saisi par l'utilisateur ? nom du fichier ?). Le choix de colonne quand plusieurs sont candidates n'existe que dans les notes, sans critère.
- **minor — s09-verify-emails — déclenchement et nouvelle tentative ambigus.**
  - AC1 dit « après un import » sans dire si l'envoi est automatique.
  - AC3 dit « une nouvelle tentative est possible » sans dire si elle est manuelle (par qui) ou automatique.
  - Ces deux formulations doivent être fixées pour devenir des tests sans ambiguïté.
- **minor — s12-csv-update-import / s09-verify-emails — conflit de mise à jour non couvert.** Un contact encore `à vérifier`, corrigé par CSV pendant que la vérification asynchrone est en cours, peut voir sa correction écrasée par le résultat du service. La note de s12 ne protège que les contacts déjà vérifiés. C'est à cadrer en recherche ou par un critère.
- **minor — s04-password-reset — cas de l'utilisateur invité.** AC1 traite l'utilisateur actif et AC3 l'email inconnu. La demande de réinitialisation par un utilisateur encore `invité` n'est pas précisée.
- **minor — s15-smartlead-push — renvoi d'un contact déjà poussé.** Pousser deux fois le même contact dans la même campagne n'est pas précisé (doublon côté Smartlead ou non). À trancher en recherche.

## Verdict
Le périmètre est entièrement couvert, il n'y a ni sortie de périmètre ni dépendance impossible. Le seul défaut réel est la contradiction s03 AC6 / s05 AC1, peu coûteuse à corriger maintenant (une phrase dans `docs/stories.md`). Elle ne bloque pas la suite, mais je recommande de la corriger avant `/ztp-architect`, pour éviter qu'un test figé de s03 casse à l'arrivée de s05.

Max severity: major
Stories ready: yes
