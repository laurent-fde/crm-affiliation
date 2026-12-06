# Revue des stories — crm-affiliation

> Revue à froid de `docs/stories.md` contre `docs/prd.md`. Il n'y a aucun intent lié. Chaque problème est classé critical / major / minor.

Sources revues :
- `docs/prd.md`, au commit fe702e7 sur main, sans modification locale.
- `docs/stories.md`, fe702e7 plus la correction de s03 (AC6 et sa note agentique) faite après la revue précédente (4e674ba), qui avait relevé la contradiction s03 AC6 / s05 AC1.
- Intents : aucun. Les 16 stories ont toutes `Source: docs/prd.md`, et `docs/intents/` n'existe pas. Le cadrage est initial, donc rien ne bloque.
- Checklist : `templates/stories-review-checklist.md`

## Couverture du périmètre

| Feature du PRD | Couverte par | OK ? |
|---|---|---|
| Connexion et déconnexion par email et mot de passe (AuthN) | s01 (+ s03 AC2 pour les membres) | ✅ |
| Invitation par email et mot de passe oublié | s03, s04 | ✅ |
| 3 rôles avec des droits différents (AuthZ) | s03 AC6 (base), s05 (matrice complète), puis complétée par s07 AC6, s12 AC5, s14 AC3, s15 AC4 | ✅ |
| Cloisonnement multi-tenant | s06 (+ notes de s10 et s13 AC5) | ✅ |
| Gestion des domaines (créer, renommer) | s02 | ✅ |
| Gestion des users par l'admin de domaine (inviter, désactiver) | s05 | ✅ |
| Import CSV qui crée une liste, sans doublon par domaine, doublons possibles entre domaines | s07 (AC1 à AC5) | ✅ |
| Vérification de l'existence via un service externe | s09 | ✅ |
| Statut de validité déduit de la vérification | s09 (AC1, AC4) | ✅ |
| Tags (créer, renommer, supprimer, poser sur les listes et sur les emails), distincts des statuts | s10, s11 | ✅ |
| Import CSV de mise à jour (statut, tags) | s12 | ✅ |
| Webhooks Smartlead qui passent un contact à « utilisé » | s13 | ✅ |
| Journal des webhooks (traité, ignoré, refusé), réservé à l'admin central | s14 | ✅ |
| Envoi de contacts vers une campagne Smartlead | s15 | ✅ |
| Dashboard de compteurs (vue globale, vue par domaine) | s16 | ✅ |
| Liste des contacts filtrable par domaine, liste, tag et statut | s08 (domaine, liste, statut) + s11 AC3 (tag) | ✅ |

Les critères de réussite 2, 3 et 4 du PRD sont aussi couverts : s07 avec s09, s13 avec s16, et s06.

- [x] Chaque feature du tableau « In scope (core loop) » du PRD est livrée par au moins une story
- [x] Chaque intent lié est accepté et couvert. Sans objet : aucun intent lié.

## Scope
- [x] Toute modification d'une exclusion du PRD s'appuie sur un intent approuvé. Sans objet : aucune exclusion n'est rouverte.
- [x] Aucune story ne dépasse le périmètre. Pas d'envoi d'email, pas d'export CSV, pas de suppression de domaine, pas de saisie manuelle de contact, pas d'édition du statut à l'unité, pas d'inscription publique, pas de rôles fins. Les deux règles ajoutées sont des restrictions à l'intérieur des 3 rôles, pas des ajouts de périmètre, et l'admin central les a validées le 06/12/2026 :
  - l'import est réservé aux admins (s07, s12) ;
  - l'envoi vers Smartlead est réservé aux admins et exclut les contacts non `valide` (s15).

## Qualité des stories
- [x] Chaque story est une tranche livrable de bout en bout, pas une couche technique
- [x] Chaque critère d'acceptation peut devenir un test (quelques ambiguïtés mineures, voir Findings)
- [x] Notes agentiques présentes et utiles, sur toutes les stories
- [x] Complexité notée, aucun 5, chaque 4 énonce son risque (s05, s06, s09, s13, s15)

## La liste dans son ensemble
- [x] L'ordre des dépendances est exécutable : aucun cycle, aucune référence en avant. s01 → s16 respecte toutes les dépendances déclarées. La note de s04 qui renvoie à s05 AC6 place un critère dans une story ultérieure, mais s04 ne dépend pas de ce travail.
- [x] Ids bien formés (`s<number>-<slug>`), uniques et stables : s01 à s16
- [~] Pas de chevauchement ni de doublon entre stories : un petit chevauchement de critère subsiste, voir le premier finding

La correction de s03 AC6 est vérifiée. AC6 ne contredit plus s05 AC1 : elle ne dit plus rien des droits de l'admin de domaine et laisse la délégation à s05. Ses règles restent vraies après s05.

## Findings

1. **minor — s03 / s05 — chevauchement de critère.** s03 AC6 (« un user de domaine ne peut ni inviter ni renvoyer une invitation… le serveur refuse ») et s05 AC4 (« un user de domaine ne peut ni inviter ni désactiver personne… le serveur refuse ») affirment la même règle pour l'invitation. Cela donne deux tests pour une seule règle, alors que la doctrine de test veut une règle testée une seule fois. Il faudrait limiter s05 AC4 à la désactivation, ou dire que s05 AC4 reprend sans retester.
2. **minor — s03 — deux sujets dans une story.** s03 AC6 contient aussi « créer ou renommer un domaine est réservé à l'admin central ». Ce droit porte sur la ressource de s02, pas sur l'invitation. C'est justifiable, parce que c'est la première story où d'autres rôles existent, mais il mélange deux sujets.
3. **minor — s03 à s05 avant s06 — état intermédiaire en production.** Chaque story part en production. Entre s03 et s06, un membre de domaine connecté peut voir la liste des domaines et des utilisateurs des autres domaines, puisque seule leur création et leur renommage sont restreints. Si de vrais membres sont invités pendant cette fenêtre, ils voient des données d'un autre domaine. Il faudrait le noter, ou dire dans s03 que la lecture des domaines et des utilisateurs reste réservée à l'admin central jusqu'à s06.
4. **minor — s04 — cas non précisé.** AC1 parle d'un utilisateur actif. Le comportement pour un utilisateur à l'état `invité` qui demande une réinitialisation n'est pas défini : même message neutre que dans AC3 ? Ou bien un email est-il envoyé ?
5. **minor — s07 AC1 — ambiguïté.** Le texte dit « crée une liste nommée », mais pas d'où vient le nom (saisi par l'utilisateur ou tiré du nom du fichier) ni si un nom de liste vide ou en double est permis.
6. **minor — s12 AC1 / AC4 — ambiguïté.** Le texte ne dit pas si `à vérifier` fait partie des valeurs acceptées par l'import de mise à jour. Si oui, s09 renverrait le contact au service, ce qui coûte de l'argent et touche la note « ne pas écraser un statut corrigé ».
7. **minor — s13 / s15 — configuration par domaine sans critère.** Les notes proposent une adresse ou un secret de webhook par domaine (s13) et peut-être une clé d'API Smartlead par domaine (s15). Aucun critère ne dit comment l'admin central obtient ou règle ces valeurs. La décision est renvoyée à la recherche, mais si elle conclut « par domaine », il faudra un écran que la story ne prévoit pas.
8. **minor — s16 — redondance interne.** AC1 (« pour chaque domaine, le nombre total ») est repris par AC4 (« l'admin central voit le total global et le détail par domaine »). De plus, AC2 et AC3 ne disent pas si l'admin central voit les compteurs de validité et d'usage par domaine ou seulement au global. Le PRD dit « emails par domaine, par validité, utilisés ou non ».
9. **minor — s05 — complexité possiblement sous-estimée.** La story regroupe deux features du PRD notées 4 (les 3 rôles et la délégation à l'admin de domaine) et reste notée 4. Le risque est bien énoncé et la base est déjà posée en s03, donc c'est acceptable. Il faut surveiller qu'elle ne dépasse pas le budget de 25 tests.

Aucun finding critical ou major.

## Verdict
Max severity: minor
Stories ready: yes
