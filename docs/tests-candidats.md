# Tests candidats, par couche

Catalogue de candidats, lu par `/ztp-research` au début de chaque story. **Rien ici n'est un
engagement** : chaque test est décidé, compté dans le `Test budget` et vu rouge dans le plan de
sa story. Une règle se teste une fois, à sa couche (`.claude/rules/tests/strategie.md`).

Source : revue de 5 agents du 17/12/2026. Chaque test asserte l'effet attendu **et** l'absence
d'effet (aucune écriture, service non appelé) : c'est ce qui le fait rougir quand la règle
disparaît. Les noms de fichier sont indicatifs (un fichier par domaine fonctionnel) : le plan
de la story les fixe.

## Policies — `src/server/policies/<domaine>.test.ts`

Rule : `tests/02-policies.md`. Chaque test : autorisé sur le domaine A **et** refusé sur B, refus typé.

| Story / AC | Nom | Fichier | Assertion (effet + absence d'effet) | Risque |
| --- | --- | --- | --- | --- |
| s05 AC3 | `AC3 — l'admin de domaine n'invite ni hors domaine ni un admin` | `users.test.ts` | autorisé dans A ; refusé hors domaine, refusé pour inviter un admin, refusé pour désactiver hors domaine | montée de droits |
| s05 AC4 | `AC4 — un user n'invite ni ne désactive` | `users.test.ts` | user refusé ; témoin admin du même domaine autorisé | « tout refuser » passerait |
| règle 1 | `rôle absent ou inconnu : tout refusé` | `users.test.ts` | rôle absent/inconnu refusé ; central autorisé | policy écrite en négatif |
| s05 AC5 | `AC5 — le central désactive n'importe qui` | `users.test.ts` | central autorisé partout ; admin de A refusé sur un admin de B | désactivation croisée |
| s15 AC4 | `AC4 — un envoi avec un contact d'un autre domaine est refusé en entier` | `smartlead-push.test.ts` | refus de tout le lot, pas de lot partiel | fuite vers une campagne étrangère |
| s15 AC5 | `AC5 — l'admin n'alimente que les campagnes de son domaine` | `smartlead-push.test.ts` | campagne de A autorisée ; de B ou `domainId` null refusée. La policy reçoit le `domainId` résolu, pas le préfixe | envoi dans le mauvais domaine |
| s27 AC1 | `AC1 — l'admin archive son domaine, pas un autre` | `domains.test.ts` | archive A autorisé ; archive B refusé ; restaurer refusé | archivage croisé |
| s27 AC5 | `AC5 — un user n'archive ni ne restaure` | `domains.test.ts` | user refusé ; témoin central autorisé | — |
| s03 AC6 | `AC6 — créer, renommer un domaine, inviter : central seul` | `domains.test.ts` | central autorisé ; user refusé | création sauvage |
| s07 AC6, s12 AC5, s14 AC3, s17 AC5, s22 AC6 | `ACn — action refusée au rôle exclu` | policy du domaine fonctionnel | une ligne par story : rôle exclu refusé, rôle permis autorisé | accès ouvert |

**À ne pas ajouter ici** : lectures cloisonnées (données, RLS, règle 6) ; session d'un user
désactivé (données) ; refus → 403 (adapters, règle 9, une fois) ; clé absente (intégrations,
règle 4) ; « matrice complète » (le typage `Record<Action, Record<Role, …>>` la garantit) ;
libellé du message (contrôle visuel).

## Services — `src/server/services/<domaine>.test.ts`

Rule : `tests/02-services.md`. Repositories simulés.

| Story / AC | Nom | Fichier | Assertion (effet + absence d'effet) | Risque |
| --- | --- | --- | --- | --- |
| s19 AC2+AC3 | `AC2 — rattachement par préfixe [CODE] exact` | `campaigns.test.ts` | `[AW]` ≠ `[AWN]` ; sans préfixe → `null` ; compte mono-domaine | campagne dans le mauvais domaine |
| s15 AC5 | `AC5 — filtre par préfixe à l'envoi` | `smartlead-push.test.ts` | `addLeads` non appelé hors préfixe ; même helper que s19, testé une fois | envoi croisé |
| s18 AC3 | `AC3 — le statut d'usage ne recule jamais` | `usage-status.test.ts` | désinscrit + réponse = aucune écriture. Passe en données si le plan choisit un `UPDATE` conditionnel SQL | statut faux |
| s22 AC1+AC2 | `AC1 — les supprimés sont exclus de l'envoi` | `smartlead-push.test.ts` | exclus, comptés à part | envoi à un désinscrit |
| s15 AC2 | `AC2 — seuls les contacts valides partent` | `smartlead-push.test.ts` | invalides non envoyés ; décompte renvoyé | bounces |
| s09 AC3 | `AC3 — panne du vérificateur : aucune écriture` | `verification.test.ts` | erreur renvoyée, aucune écriture | statuts corrompus |
| s09 AC4 | `AC4 — résultat inconnu : aucune écriture` | `verification.test.ts` | signalement, aucune écriture | faux « valide » |
| s07 AC3+AC5 | `AC3 — l'import normalise et dédoublonne` | `imports.test.ts` | trim, casse ; doublons du fichier fusionnés ; résumé créés/rattachés/ignorés | doublons, compteurs faux |
| s12 AC1+AC4 | `AC1 — l'import de mise à jour ne touche que la validité` | `imports.test.ts` | seul le champ validité écrit ; statut inconnu signalé | écrasement de données |
| s12 AC3 | `AC3 — un email absent n'est pas créé` | `imports.test.ts` | aucun `create` ; compté ignoré | contacts fantômes |
| s21 AC4 | `AC4 — événement sans correspondance ignoré` | `events.test.ts` | aucune écriture, pas d'exception | webhook en erreur |
| s13 AC3 | `AC3 — webhook pour un email absent ne crée rien` | `webhooks.test.ts` | aucun `create` | contacts fantômes |
| s22 AC4 | `AC4 — échec du blocage Smartlead : suppression gardée` | `suppressions.test.ts` | suppression écrite ; échec enregistré | désinscription perdue |
| s04 AC3 | `AC3 — email inconnu : même réponse qu'un connu` | `auth.test.ts` | réponses identiques | énumération des comptes |
| s17 AC2 | `AC2 — la clé n'est exposée que masquée` | `smartlead-config.test.ts` | 4 derniers caractères seulement | fuite de la clé |
| s19 AC5, s20 AC4 | `AC5 — une erreur Smartlead garde les dernières données` | `campaigns.test.ts` | aucune écriture sur erreur | données effacées |
| s23 AC3 | `AC3 — une tâche reprise repart de sa progression` | `imports.test.ts` | reprise au bon lot | double traitement |
| s02 AC2 | `AC2 — code hors format refusé` | `domains.test.ts` | 2-8, `A-Z0-9` ; `create` non appelé | code inutilisable |

**À ne pas ajouter ici** : unicités, tags en double, instantané hebdo, concurrence d'imports
(données, SQL) ; périmètre de domaine (données, RLS/repository) ; filtres de requête s08 et
s09 AC2 (données, repository) ; refus par rôle (policies) ; cascades s10/s11 (données, FK) ;
« un tag ne change pas les statuts », « réimport ne sort pas de la suppression », « l'envoi ne
change pas l'usage » (nulle part : verts sans la règle) ; Supabase Auth s03 AC4, s05 AC6 (E2E
ou données).

## Données SQL — `src/server/repositories/<domaine>.int.test.ts`

Rule : `tests/03-donnees-integration.md`. Supabase temporaire de la CI, client connecté par compte du seed.

| Story / AC | Nom | Fichier | Assertion (effet + absence d'effet) | Risque |
| --- | --- | --- | --- | --- |
| s05 AC2 | `AC2 — un user désactivé ne lit plus rien` | `users.int.test.ts` | même client : 1 ligne puis 0 | session encore ouverte |
| s27 AC3 | `AC3 — un membre d'un domaine archivé ne lit ni n'écrit` | `domains.int.test.ts` | 0 ligne, écriture refusée ; + contrôle `pg_policies` : chaque table avec `domain_id` appelle la même fonction (couvre « toute table » de s06 AC4) | domaine mort encore actif |
| s13 AC5 | `AC5 — un webhook de A ne touche pas le contact B de même email` | `webhooks.int.test.ts` | client admin : contact B inchangé | fuite entre domaines |
| s23 AC4 | `AC4 — deux imports concurrents : un contact par email` | `contacts.int.test.ts` | `Promise.all` : un seul contact, aucune erreur | doublons |
| s17 AC5 | `AC5 — un membre ne lit pas la config Smartlead` | `smartlead-config.int.test.ts` | membre : 0 ligne ; central : 1 | fuite de la clé |
| s14 AC3 | `AC3 — un membre ne lit pas le journal des webhooks` | `webhooks.int.test.ts` | membre : 0 ligne ; central : lit | fuite de contenu |
| s26 AC4 | `AC4 — nom ou code d'un domaine archivé reste réservé` | `domains.int.test.ts` | casse ignorée ; erreur `23505` | collision de codes |
| s07 AC2 | `AC2 — le réimport rattache sans toucher les statuts` | `contacts.int.test.ts` | statuts inchangés (vaut pour s22 AC3) | statuts écrasés |
| s07 AC4 | `AC4 — même email dans un autre domaine : contact distinct` | `contacts.int.test.ts` | deux lignes, une par domaine | cloisonnement cassé |
| s23 AC3 | `AC3 — rejouer un lot ne double rien` | `imports.int.test.ts` | ni rattachement ni progression doublés | compteurs faux |
| s25 AC3 | `AC3 — un instantané par domaine et par semaine` | `snapshots.int.test.ts` | second insert refusé | rapports faux |
| s24 AC3 | `AC3 — un membre de B ne reçoit aucun événement de A` | `realtime.int.test.ts` | aucun événement reçu ; un seul test, lent | fuite temps réel |
| s10 AC4, s11 AC4 | `AC4 — supprimer un tag le retire des listes et contacts` | `tags.int.test.ts` | cascade : 0 lien restant | liens orphelins |
| s06 AC3 | `AC3 — l'admin central lit A et B` | `domains.int.test.ts` | membership `domain_id` nul : lignes de A et B | central aveugle |

**À ne pas ajouter ici** : s18 AC3 (services, sauf `UPDATE` conditionnel) ; s02 AC4
(services) ; un test RLS par table (le contrôle `pg_policies` suffit) ; s21 AC3 (même requête
que s13, déjà couverte) ; s26 AC3 ; Supabase Auth s03/s04 et reconnexion s24 AC4 (E2E ou
nulle part) ; compteurs s16/s25 (services, sauf vue SQL).

## Adapters d'entrée et intégrations

Rules : `tests/01-presentation-adapters.md` (service simulé), `tests/02-integrations.md` (faux service).

| Story / AC | Nom | Fichier | Assertion (effet + absence d'effet) | Risque |
| --- | --- | --- | --- | --- |
| s13 | `ACn — même réponse que l'email existe ou non` | `src/app/api/webhooks/smartlead/route.test.ts` | statut et corps identiques | énumération |
| s14 AC1 | `AC1 — webhook refusé journalisé sans contenu` | `src/app/api/webhooks/smartlead/route.test.ts` | « refusé » + date seulement, aucun corps stocké | fuite de données |
| s21 AC4 | `AC4 — corps illisible ignoré` | route du webhook générique | 2xx, pas de 500, service non appelé | rejeux en boucle |
| s19 AC5, s20 AC4 | `AC5 — Smartlead injoignable` | `src/server/integrations/smartlead.test.ts` | `{ ok: false, raison: "indisponible" }`, sans exception, avec timeout | plantage, attente infinie |
| s17 AC1 | `AC1 — clé refusée ≠ indisponible` | `src/server/integrations/smartlead.test.ts` | 401 et 5xx distingués ; clé jamais dans le résultat | mauvais diagnostic, fuite |
| s15 AC3 | `AC3 — envoi partiel traduit` | `src/server/integrations/smartlead.test.ts` | envoyés/échoués comptés | compteurs faux |
| s19 AC1 | `AC1 — pagination complète, 429 sans boucle` | `src/server/integrations/smartlead.test.ts` | toutes les pages ; 429 → `limite_atteinte`, aucun nouvel appel | campagnes manquantes, boucle |
| s07 AC5 | `AC5 — fichier absent ou vide : message` | `src/app/(app)/listes/import/actions.test.ts` | message renvoyé, service non appelé | import vide silencieux |

**À ne pas ajouter ici** : lecture du CSV dans l'action (services) ; rejeu de webhook dans la
route (données, règle 7) ; webhook A sur contact B (services + données) ; action de renommage
qui ignore le code (services, règle 2) ; refus par rôle par action (policies ; règle 9 une
fois) ; adapter Resend (aucun : ADR 009, SMTP de Supabase Auth) ; vrais appels Smartlead
(smoke test) ; composants d'affichage (contrôle visuel).

## E2E — `e2e/<id>-<slug>.spec.ts`

Rule : `tests/01-presentation-e2e.md`. En plus de s01 et s07 (`strategie.md`) :

| Story | Scénario | Effet observé |
| --- | --- | --- |
| s03 | invitation → Mailpit → lien → mot de passe → connecté | URL de l'app atteinte, session ouverte |
| s13 | POST webhook sans session, bon secret | 2xx (et non 307 vers `/connexion`), contact relu « utilisé » |

Pas d'E2E : s02, s04, s08, s15, s16, s17, s19, s20, s22, s23, s24, s26.

## Besoins du seed

UUID fixes, mots de passe connus, enrichi story par story :

- s01-s02 : central (`domain_id` nul), admin A, user A, admin B ;
- s05 : un user A à désactiver (état neuf à chaque run de la CI) ;
- s26-s27 : domaine C archivé, avec un membre et une ligne ;
- s07 : même email dans A et B ; un contact A déjà valide et utilisé ;
- s10-s11 : un tag de A posé sur une liste et un contact ;
- s14/s17 : événements webhook de A, config Smartlead de A.

Hors seed : une aide dans `src/test/` qui renvoie un client connecté par compte du seed.

## Trous et incohérences des stories

À trancher dans la research ou le plan de la story concernée :

- **s21** : aucun critère de refus pour les sources génériques réservées à l'admin central.
- **s22 AC6** : ne dit pas si un user voit la liste de suppression de son domaine.
- **s05** : ne dit pas si un admin de domaine peut désactiver un autre admin de son domaine, ni se désactiver lui-même.
- **s26** : la note dit « testée une fois, au niveau service » pour AC5, mais c'est une clause `archived_at IS NULL` → données (ligne 8 de `strategie.md`).
- **s02 AC2** mêle le format (services) et l'unicité (données, `23505`) : à réécrire en AC2 (vide ou mal formé, services) et AC2 bis (déjà utilisé, casse ignorée, données).
- **s02 AC3** : son « nom déjà utilisé » est couvert par la contrainte d'AC2 bis ; AC3 ne garde que le renommage et le nom vide, pour ne pas tester la règle deux fois.
- **s05 AC2, s14 AC3, s17 AC5** mêlent refus serveur et RLS : le plan répartit entre policies et données.

Hors stories (garde-fous du dépôt, CI) : chores à venir, pas dans ce fichier.
