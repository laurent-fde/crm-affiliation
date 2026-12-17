# Revue des stories — crm-affiliation (2e passage, intention i001)

> Revue en contexte neuf de `docs/stories.md` comparé à `docs/prd.md` et à l'intention acceptée liée. Chaque problème est classé critical, major ou minor.

Sources relues : worktree `.worktrees/stories-i001`, branche `docs/stories-i001`, base `180501d` plus les corrections de ce passage.

- `docs/prd.md` à `180501d`, inchangé.
- `docs/intents/i001-archive-domain.md` : intention du repo, `validated: yes`, revalidée par Laurent Fassert le 2026-12-17T17:37:03Z après correction de « Scope decisions » ; fournit `s26-archive-domain` et `s27-archived-domain-access`.
- `docs/stories.md`, s01 à s27.

## Couverture du périmètre

| Fonction du PRD / résultat de l'intention acceptée       | Couvert par                                                         | OK ?                                 |
| -------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------ |
| Connexion et déconnexion                                 | s01                                                                 | ✅                                   |
| Invitation et mot de passe oublié                        | s03, s04                                                            | ✅                                   |
| 3 rôles                                                  | s03 AC6, s05                                                        | ✅                                   |
| Cloisonnement multi-tenant                               | s06                                                                 | ✅                                   |
| Gestion des domaines (création, renommage, code fixe)    | s02                                                                 | ✅                                   |
| Gestion des users par l'admin de domaine                 | s05                                                                 | ✅                                   |
| Import CSV et doublons                                   | s07                                                                 | ✅                                   |
| Vérification externe des emails, statut de validité     | s09                                                                 | ✅                                   |
| Tags (listes et emails)                                  | s10, s11                                                            | ✅                                   |
| Import CSV de mise à jour                                | s12                                                                 | ✅                                   |
| Webhooks Smartlead, statut « utilisé », journal          | s13, s14                                                            | ✅                                   |
| Envoi vers Smartlead, désactivé sans clé                 | s15, s17 AC4                                                        | ✅                                   |
| Dashboard de compteurs                                   | s16                                                                 | ✅                                   |
| Liste des contacts filtrable                             | s08, s11 AC3                                                        | ✅                                   |
| Configuration, statistiques, campagnes Smartlead         | s17, s18, s19                                                       | ✅                                   |
| Historique des échanges                                  | s20                                                                 | ✅                                   |
| Webhooks d'une source générique                          | s21                                                                 | ✅                                   |
| Liste de suppression par domaine                         | s22                                                                 | ✅                                   |
| Gros imports en arrière-plan                             | s23                                                                 | ✅                                   |
| Dashboard temps réel, historique des compteurs           | s24, s25                                                            | ✅                                   |
| i001 : un domaine archivé quitte la liste par défaut     | s26 AC1                                                             | ✅                                   |
| i001 : il quitte tous les choix de domaine               | s26 AC5 + notes dans s03, s07, s08, s12, s16, s17, s19, s21         | ✅ (note absente de s14, s15, s22)   |
| i001 : consultable via le filtre « archivés »            | s26 AC2                                                             | ✅                                   |
| i001 : restauration à l'identique, sans perte            | s26 AC3, s27 AC4                                                    | ✅                                   |
| i001 : nom et code restent réservés                      | s26 AC4                                                             | ✅                                   |
| i001 : l'admin de domaine archive le sien, ne restaure pas | s27 AC1                                                           | ✅                                   |
| i001 : un user de domaine ne peut ni archiver ni restaurer | s27 AC5                                                           | ✅                                   |
| i001 : les membres perdent tout accès (RLS)              | s27 AC2, AC3                                                        | ✅                                   |
| i001 : l'accès revient à la restauration                 | s27 AC4                                                             | ✅                                   |
| i001 : suppression douce, sans migration destructrice    | note de s26                                                         | ✅                                   |

- [x] Chaque fonction « In scope » du PRD est livrée par au moins une story (25 sur 25).
- [x] L'intention liée est acceptée et son résultat est couvert.

## Périmètre

- [x] La levée de l'exclusion « Suppression de domaines » du PRD est explicite et approuvée dans i001 : levée pour la seule suppression douce, la suppression définitive reste exclue.
- [x] Aucune story ne sort du périmètre.

## Qualité des stories

- [x] Chaque story est une tranche livrable de bout en bout.
- [x] Chaque critère peut devenir un test ; les droits par rôle sont tous dans s27, plus de contradiction avec s26.
- [x] Notes agentiques présentes et utiles (quelques manques mineurs).
- [x] Complexité notée, aucun 5 (s26 = 2, s27 = 3).

## La liste dans son ensemble

- [x] Ordre exécutable : s01 → s02 → s26 → s03 … s06 → s27 → s07 … s25 ; s26 n'utilise plus aucun rôle, s27 dépend de s26, s05, s06.
- [x] Ids bien formés, uniques et stables.
- [x] Pas de recouvrement : s26 porte les actions de l'admin central et la lecture partagée, s27 les droits des rôles et la coupure RLS.

## Constats

- **minor — s14, s15, s22 :** filtres ou choix de domaine sans la note « lecture partagée de s26 (AC5) » (journal s14 AC2, envoi s15, liste de suppression s22 AC6). Ajouter la note, ou décider de garder les domaines archivés dans ces vues (un journal est un historique).
- **minor — traitements de fond et agrégats :** rien ne dit ce que deviennent pour un domaine archivé les webhooks entrants (s13, s18, s21), la vérification (s09), un import en cours (s23), la synchro de la liste de suppression (s22), l'instantané (s25), ni si les totaux de s16/s25 comptent les domaines archivés. Ces flux passent par le client `admin` qui contourne la RLS. Décision humaine à prendre à la recherche de s27 ou dans les stories concernées.
- **minor — s26, dernière note :** la citation de la note de s02 est périmée (« suppression définitive » désormais).
- **minor — s27 :** ordre de lecture AC1, AC5, AC2… ; déplacer AC5 en fin sans renuméroter.
- **minor — s27, complexité 3 :** touche la fonction d'appartenance dont dépend toute la RLS ; un 4 avec risque nommé serait plus juste. Sans effet sur la voie (`full` de toute façon).

Tous les constats du 1er passage (2 critical, 2 major, 4 minor) sont corrigés.

## Verdict

Aucun critical ni major. Les 5 minor sont des retouches de texte dans `docs/stories.md`, au choix de l'humain ; elles ne bloquent pas s26.

Max severity: minor
Stories ready: yes
