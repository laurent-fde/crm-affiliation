# User Stories — crm-affiliation

> One story = one shippable slice, written to be executed by an agent.
> Id format: `s<number>-<short-slug>` — reused in every pipeline file and in the branch name.

Ordre d'exécution : s01 → s25, dans l'ordre des numéros, sauf s26 (juste après s02) et s27 (juste après s06).

Vocabulaire commun à toutes les stories :
- **Domaine** : un domaine d'affiliation, espace isolé (multi-tenant). Toutes les données (utilisateurs de domaine, listes, contacts, tags, campagnes) appartiennent à un domaine.
- **Code de domaine** : un code court et fixe, choisi à la création du domaine, qui ne change plus. Il sert de préfixe aux noms de campagnes Smartlead.
- **Membre de domaine** : un admin de domaine ou un user de domaine.
- **Liste** : un ensemble de contacts d'un domaine, créé par un import CSV.
- **Contact** : un email unique dans un domaine. Il peut appartenir à plusieurs listes de son domaine.
- **Statut de validité** : `à vérifier`, puis le résultat de la vérification (valide, risqué, invalide, bounce…). Calculé par l'outil, ce n'est pas un tag.
- **Statut d'usage** : `non utilisé` par défaut, `utilisé` après un webhook Smartlead (s13), puis `a répondu`, `bounce à l'envoi` ou `désinscrit` (s18, et sources génériques en s21). Calculé par l'outil, ce n'est pas un tag. `bounce à l'envoi` (statut d'usage) n'est pas le `bounce` du statut de validité.
- **Clé Smartlead** : la clé d'API Smartlead d'un domaine, saisie par l'admin central (s17). Un même compte Smartlead peut servir plusieurs domaines. Sans clé, les fonctions qui utilisent l'API Smartlead sont désactivées.
- **Tag** : une étiquette libre, créée par un utilisateur, posée sur une liste ou sur un contact.

## Story s01-admin-sign-in — Connexion de l'admin central
Source: docs/prd.md

**As an** admin central **I want** to sign in and out of the application **so that** only I can access its data.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Un admin central qui saisit un email et un mot de passe valides est connecté et arrive sur la page d'accueil de l'application.
- [ ] AC2 — Un email ou un mot de passe incorrect affiche un message d'erreur et ne connecte personne.
- [ ] AC3 — Un visiteur non connecté qui ouvre une page de l'application est redirigé vers la page de connexion.
- [ ] AC4 — Un utilisateur connecté qui se déconnecte revient à la page de connexion et ne peut plus ouvrir les pages de l'application.

### Dependencies
Aucune (première story, sur la fondation posée par `/ztp-architect`).

### Agentic notes
- Pas d'inscription publique (hors périmètre) : le compte admin central est créé une fois par une commande ou un seed documenté.
- PRD : préférence Supabase pour l'authentification, à trancher par l'architecture. Ne pas coder l'authentification à la main si le fournisseur retenu la fournit.
- Les secrets vont dans `.env.local`, jamais dans un fichier versionné.
- La page d'accueil peut rester vide : le dashboard arrive en s16.

## Story s02-manage-domains — Gestion des domaines
Source: docs/prd.md

**As an** admin central **I want** to create, rename and list affiliation domains **so that** I can organize contacts by activity.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — L'admin central crée un domaine avec un nom et un code. Il apparaît dans la liste des domaines avec son nom et son code.
- [ ] AC2 — Créer un domaine avec un nom ou un code vide, mal formé, ou déjà utilisé par un autre domaine, affiche une erreur et ne crée rien.
- [ ] AC3 — L'admin central renomme un domaine. Le nouveau nom apparaît dans la liste. Un nom vide ou déjà utilisé est refusé avec une erreur.
- [ ] AC4 — Le code d'un domaine ne peut pas être modifié après sa création : renommer le domaine laisse son code inchangé, et le serveur refuse toute modification du code.

### Dependencies
s01-admin-sign-in.

### Agentic notes
- La suppression définitive d'un domaine est hors périmètre ; l'archivage (suppression douce) arrive en s26 (intention i001).
- L'unicité du nom ignore la casse (« Crypto » = « crypto »).
- Code de domaine : 2 à 8 caractères, lettres majuscules et chiffres (par exemple `AWN`), unique. Il sert de préfixe aux campagnes Smartlead (s19) : le changer détacherait toutes ses campagnes, d'où AC4.
- Toutes les données créées ensuite porteront une référence au domaine : c'est la base du cloisonnement de s06.

## Story s03-invite-users — Invitation des utilisateurs par email
Source: docs/prd.md

**As an** admin central **I want** to invite a person by email into a domain with a role **so that** they create their own password and access the application.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — L'admin central invite un email dans un domaine avec un rôle (admin de domaine ou user de domaine). L'utilisateur apparaît dans la liste des utilisateurs du domaine avec l'état `invité`, et un email d'invitation contenant un lien lui est envoyé.
- [ ] AC2 — La personne invitée qui ouvre le lien et choisit un mot de passe passe à l'état `actif` et peut se connecter.
- [ ] AC3 — Un lien d'invitation déjà utilisé ou expiré est refusé avec un message, et ne permet pas de définir de mot de passe.
- [ ] AC4 — Inviter un email déjà associé à un utilisateur affiche une erreur et n'envoie rien.
- [ ] AC5 — L'admin central renvoie l'invitation d'un utilisateur à l'état `invité` : un nouvel email avec un nouveau lien est envoyé, et l'ancien lien est refusé.
- [ ] AC6 — Créer ou renommer un domaine est réservé à l'admin central, et un user de domaine ne peut ni inviter ni renvoyer une invitation : pour ces utilisateurs, ces écrans ne sont pas proposés et le serveur refuse l'action. Les droits d'invitation de l'admin de domaine sont définis par s05, pas par cette story.

### Dependencies
s02-manage-domains.

### Agentic notes
- Le choix de domaine ne propose que les domaines actifs : utiliser la lecture partagée de s26 (AC5), un domaine archivé n'y apparaît jamais (intention i001).
- Service d'envoi d'emails transactionnels à choisir à l'architecture (dépendance du PRD). Ne jamais envoyer de vrai email dans les tests : simuler l'envoi.
- Si le fournisseur d'authentification retenu sait envoyer les invitations, l'utiliser plutôt que de construire un système de jetons maison.
- Un utilisateur de domaine est rattaché à un seul domaine.
- AC6 pose la base de la matrice des droits avec des règles qui restent vraies après s05 : son test ne doit pas porter sur l'admin de domaine. Tant que s05 n'est pas livrée, le plus simple est de ne pas ouvrir l'invitation à l'admin de domaine ; s05 la lui délègue ensuite, s06 traite l'isolation entre domaines.
- AC5 évite l'impasse d'un lien expiré : c'est le seul moyen de faire rejoindre un invité, puisque la suppression d'utilisateur n'existe pas.

## Story s04-password-reset — Mot de passe oublié
Source: docs/prd.md

**As a** user of the application **I want** to reset a forgotten password by email **so that** I can get my access back without asking anyone.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Un utilisateur actif qui demande la réinitialisation depuis la page de connexion reçoit un email contenant un lien.
- [ ] AC2 — Ouvrir le lien et choisir un nouveau mot de passe permet de se connecter avec, et l'ancien ne fonctionne plus.
- [ ] AC3 — Une demande pour un email inconnu affiche exactement le même message qu'un email connu, et n'envoie rien.
- [ ] AC4 — Un lien de réinitialisation déjà utilisé ou expiré est refusé.

### Dependencies
s03-invite-users (service d'envoi d'emails en place).

### Agentic notes
- AC3 évite de révéler quels emails ont un compte.
- Même service d'envoi que s03, simulé dans les tests.
- Un utilisateur désactivé ne doit pas pouvoir réactiver son accès par ce biais : c'est un critère de s05 (AC6).

## Story s05-domain-admin-users — Rôles et gestion des users par l'admin de domaine
Source: docs/prd.md

**As a** domain admin **I want** to invite and deactivate the users of my own domain **so that** I manage my team without going through the central admin.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Un admin de domaine invite un user dans son propre domaine, ou lui renvoie son invitation, selon le parcours de s03.
- [ ] AC2 — Un admin de domaine désactive un user de son domaine. Le user désactivé ne peut plus se connecter, et une session déjà ouverte ne donne plus accès aux données.
- [ ] AC3 — Un admin de domaine ne peut ni inviter dans un autre domaine, ni inviter un admin de domaine, ni désactiver un utilisateur d'un autre domaine : le serveur refuse.
- [ ] AC4 — Un user de domaine ne peut ni inviter ni désactiver personne : les écrans ne sont pas proposés et le serveur refuse l'action.
- [ ] AC5 — L'admin central désactive n'importe quel utilisateur, y compris un admin de domaine. L'utilisateur désactivé ne peut plus se connecter.
- [ ] AC6 — Un utilisateur désactivé qui réinitialise son mot de passe (parcours de s04) ne peut toujours pas se connecter.

### Dependencies
s03-invite-users, s04-password-reset (AC6 utilise son parcours).

### Agentic notes
- **Risque (complexité 4)** : brique AuthZ. Cette story porte deux features du PRD notées 4 (les 3 rôles et la délégation à l'admin de domaine) : c'est ici que la matrice des droits des trois rôles est complétée, à partir de la base posée par s03 AC6. Chaque droit est vérifié côté serveur, jamais seulement en masquant un bouton. AC3 et AC4 se testent en appelant directement le serveur.
- Les droits sont définis à un seul endroit (une matrice rôle → actions), que les stories suivantes complètent (import réservé aux admins en s07 et s12, journal réservé à l'admin central en s14, envoi vers Smartlead réservé aux admins en s15, configuration Smartlead en s17, campagnes en s19, sources génériques en s21, liste de suppression en s22).
- Créer et renommer un domaine restent réservés à l'admin central (s03 AC6).
- Les rôles fins sont hors périmètre.

## Story s06-domain-isolation — Cloisonnement multi-tenant des domaines
Source: docs/prd.md

**As a** domain member **I want** to see only my own domain **so that** each domain's data stays private from the others.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Un membre de domaine connecté ne voit dans l'application que son propre domaine et ses utilisateurs.
- [ ] AC2 — Un membre de domaine qui demande un domaine ou un utilisateur d'un autre domaine (en changeant un identifiant dans l'URL ou en appelant directement le serveur) reçoit un refus et aucune donnée.
- [ ] AC3 — L'admin central voit tous les domaines et tous leurs utilisateurs.
- [ ] AC4 — Toute donnée rattachée à un domaine est filtrée par la même règle d'accès, appliquée côté serveur ou base de données : une requête faite avec l'identité d'un membre du domaine A ne renvoie aucune ligne du domaine B.

### Dependencies
s05-domain-admin-users.

### Agentic notes
- **Risque (complexité 4)** : brique multi-tenant, et critère de réussite n° 4 du PRD. La règle doit vivre au plus près des données (par exemple des règles d'accès par ligne si l'architecture retient Supabase), pour qu'une story future ne puisse pas l'oublier.
- Les stories s07 à s25 ajoutent des données de domaine (listes, contacts, tags, webhooks, clés Smartlead, campagnes, sources génériques, liste de suppression, tâches d'import, instantanés) : chacune doit se placer sous cette règle, et la revue le vérifie. À partir de s27, cette règle d'appartenance exclut aussi les domaines archivés (une seule fonction SQL) : les nouvelles tables en héritent sans rien ajouter.
- AC4 se teste avec deux domaines et deux identités, pas en lisant le code.

## Story s07-import-csv — Import CSV d'une liste dans un domaine
Source: docs/prd.md

**As an** admin central or domain admin **I want** to import a CSV of emails into a domain as a new list **so that** contacts are centralized without duplicates.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Importer un CSV avec une colonne email dans un domaine crée une liste nommée, et un contact par email nouveau dans ce domaine, au statut de validité `à vérifier` et au statut d'usage `non utilisé`.
- [ ] AC2 — Un email déjà présent dans le domaine n'est pas recréé : le contact existant est rattaché à la nouvelle liste.
- [ ] AC3 — Un email présent deux fois dans le même fichier ne crée qu'un seul contact.
- [ ] AC4 — Un email déjà présent dans un autre domaine est créé comme un contact distinct dans le domaine de l'import, et le contact de l'autre domaine reste inchangé.
- [ ] AC5 — Les lignes dont l'email est mal formé sont ignorées. À la fin de l'import, un résumé affiche le nombre de contacts créés, rattachés et de lignes ignorées.
- [ ] AC6 — Un user de domaine ne peut pas importer : l'écran n'est pas proposé et le serveur refuse l'action.

### Dependencies
s06-domain-isolation.

### Agentic notes
- Le choix de domaine ne propose que les domaines actifs : utiliser la lecture partagée de s26 (AC5), un domaine archivé n'y apparaît jamais (intention i001).
- Brique fichiers (upload et traitement de CSV).
- Comparaison des emails : sans tenir compte de la casse ni des espaces autour (`Jean@X.com ` = `jean@x.com`).
- Seule la colonne email est exigée. Si plusieurs colonnes sont candidates, l'utilisateur choisit laquelle. Les autres colonnes ne sont pas stockées (le PRD n'en parle pas).
- Volume : environ 10 000 emails au total sur 3 mois. Un fichier de plusieurs milliers de lignes doit passer sans délai d'attente du serveur.
- Un admin de domaine n'importe que dans son domaine (règle de s06).
- Qui importe : l'admin central et l'admin de domaine, pas le user de domaine. Règle validée par l'admin central le 06/12/2026.

## Story s08-contacts-list — Liste des contacts filtrable
Source: docs/prd.md

**As a** domain member or admin central **I want** to browse contacts and filter them **so that** I can find a precise segment.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — La liste des contacts affiche, pour chaque contact, son email, ses listes, son statut de validité et son statut d'usage.
- [ ] AC2 — Filtrer par liste n'affiche que les contacts de cette liste.
- [ ] AC3 — Filtrer par statut de validité, ou par statut d'usage, n'affiche que les contacts dans ce statut.
- [ ] AC4 — L'admin central peut filtrer par domaine. Un membre de domaine ne voit que les contacts de son domaine, sans filtre de domaine proposé.
- [ ] AC5 — Les listes d'un domaine sont consultables avec leur nom, leur date d'import et leur nombre de contacts.

### Dependencies
s07-import-csv.

### Agentic notes
- Le choix de domaine ne propose que les domaines actifs : utiliser la lecture partagée de s26 (AC5), un domaine archivé n'y apparaît jamais (intention i001).
- Le filtre par tag arrive en s10 et s11 : prévoir l'emplacement, ne pas l'implémenter ici.
- Pagination nécessaire : plusieurs milliers de contacts par domaine.
- Aucun export CSV (hors périmètre).

## Story s09-verify-emails — Vérification de l'existence des emails
Source: docs/prd.md

**As an** admin central **I want** every imported email to be verified by an external service **so that** each contact gets a validity status.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Après un import, les contacts `à vérifier` sont envoyés au service de vérification, et chacun reçoit le statut correspondant au résultat (valide, risqué, invalide…).
- [ ] AC2 — Un contact déjà vérifié n'est pas renvoyé au service quand il est rattaché à une nouvelle liste.
- [ ] AC3 — Si le service est indisponible ou renvoie une erreur, les contacts concernés restent `à vérifier`, l'erreur est visible par l'admin central, et une nouvelle tentative est possible.
- [ ] AC4 — Chaque résultat possible renvoyé par le service donne un statut de validité de l'outil. Un résultat inconnu du service laisse le contact `à vérifier` et le signale à l'admin central.

### Dependencies
s08-contacts-list (pour voir les statuts).

### Agentic notes
- **Risque (complexité 4)** : brique intégration externe, service payant (type ZeroBounce ou NeverBounce, à choisir à l'architecture). Vérifier sa vraie API, ses limites de débit et ses résultats possibles dans sa documentation, ne pas les supposer.
- Budget du PRD : 100 €/mois au total. Ne jamais vérifier deux fois le même contact (AC2), et ne jamais appeler le service réel dans les tests : le simuler.
- Volume : des milliers d'emails par import. Le service fonctionne souvent par lots asynchrones (envoi puis récupération du résultat plus tard) : à confirmer en recherche.
- La correspondance entre les résultats du service et les statuts de l'outil est définie à un seul endroit : s12 réutilise la même liste de statuts.
- La clé d'API va dans `.env.local`.
- Un même email présent dans deux domaines est deux contacts : il est vérifié deux fois. Optimisation hors V1.

## Story s10-manage-tags — Gestion des tags et tags de listes
Source: docs/prd.md

**As a** domain member or admin central **I want** to create, rename and delete tags and put them on lists **so that** I can label my lists freely.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Un utilisateur crée un tag avec un nom dans un domaine. Il apparaît dans la liste des tags du domaine.
- [ ] AC2 — Créer un tag avec un nom vide, ou déjà utilisé dans le même domaine, affiche une erreur et ne crée rien.
- [ ] AC3 — Renommer un tag change son nom partout où il est posé.
- [ ] AC4 — Supprimer un tag le retire de toutes les listes où il était posé.
- [ ] AC5 — Un utilisateur pose un tag sur une liste et l'en retire. Filtrer les listes par tag n'affiche que les listes qui le portent.

### Dependencies
s08-contacts-list.

### Agentic notes
- Les tags appartiennent à un domaine et suivent la règle de s06 : un domaine ne voit jamais les tags d'un autre (cloisonnement du PRD).
- « Modifier un tag » du PRD = le renommer. Pas de couleur ni de description en V1.
- Les tags sont distincts des statuts : un statut n'est jamais modifiable via l'écran des tags.
- Les tags de contacts arrivent en s11, avec la suppression d'un tag côté contacts : ne pas les construire ici.

## Story s11-tag-contacts — Tags sur les contacts
Source: docs/prd.md

**As a** domain member or admin central **I want** to put tags on contacts and filter by them **so that** I can segment contacts beyond their list.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Un utilisateur sélectionne un ou plusieurs contacts dans la liste des contacts et leur pose un tag existant de leur domaine.
- [ ] AC2 — Un utilisateur retire un tag d'un ou plusieurs contacts sélectionnés.
- [ ] AC3 — Filtrer la liste des contacts par tag n'affiche que les contacts qui le portent.
- [ ] AC4 — Supprimer un tag (écran de s10) le retire aussi de tous les contacts où il était posé.

### Dependencies
s10-manage-tags.

### Agentic notes
- Poser un tag ne modifie ni le statut de validité ni le statut d'usage.
- Sélection multiple nécessaire : quelques centaines de contacts à la fois doivent pouvoir être tagués.
- L'édition du statut contact par contact reste hors périmètre : seuls les tags se posent à la main.

## Story s12-csv-update-import — Import CSV de mise à jour
Source: docs/prd.md

**As an** admin central or domain admin **I want** to import a CSV that corrects the validity status or tags of existing contacts **so that** I can fix their quality without editing them one by one.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Un CSV de mise à jour avec une colonne email et une colonne statut change le statut de validité des contacts existants du domaine. Le statut d'usage n'est jamais modifié par cet import.
- [ ] AC2 — Un CSV de mise à jour avec une colonne email et une colonne tags pose ces tags sur les contacts existants du domaine. Un tag inconnu est créé dans le domaine.
- [ ] AC3 — Un email absent du domaine n'est pas créé, et il est compté dans le résumé comme ignoré.
- [ ] AC4 — Une valeur de statut inconnue laisse le contact inchangé, et la ligne est signalée dans le résumé.
- [ ] AC5 — Un user de domaine ne peut pas lancer un import de mise à jour : l'écran n'est pas proposé et le serveur refuse l'action.

### Dependencies
s09-verify-emails (les statuts existent), s11-tag-contacts.

### Agentic notes
- Le choix de domaine ne propose que les domaines actifs : utiliser la lecture partagée de s26 (AC5), un domaine archivé n'y apparaît jamais (intention i001).
- Ce n'est pas l'import de s07 : aucun contact créé, aucune liste créée.
- Les valeurs de statut acceptées sont les statuts de validité de s09. Le statut d'usage ne change que par les webhooks (s13, s18, s21), jamais par cet import.
- Un statut corrigé à la main ne doit pas être écrasé par une nouvelle vérification (s09 AC2 ne renvoie déjà pas un contact vérifié).
- Retirer des tags par CSV n'est pas demandé : le CSV ajoute des tags.

## Story s13-smartlead-webhook — Webhooks Smartlead et statut « utilisé »
Source: docs/prd.md

**As an** admin central **I want** Smartlead webhooks to mark contacts as used **so that** I know which contacts have been used without tracking them by hand.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Un webhook Smartlead authentique qui désigne un email d'un domaine fait passer ce contact au statut d'usage `utilisé`.
- [ ] AC2 — Un webhook qui ne prouve pas qu'il vient de Smartlead (secret absent ou faux) est refusé et ne change rien.
- [ ] AC3 — Un webhook qui désigne un email absent du domaine ne crée aucun contact et ne change rien.
- [ ] AC4 — Recevoir deux fois le même webhook laisse le contact `utilisé`, sans erreur.
- [ ] AC5 — Un webhook rattaché au domaine A ne modifie jamais un contact du domaine B, même si le même email existe dans les deux.

### Dependencies
s08-contacts-list (pour voir le statut d'usage).

### Agentic notes
- **Risque (complexité 4)** : brique webhook entrant et intégration externe. Lire la documentation réelle des webhooks Smartlead en recherche (événements disponibles, contenu envoyé, mécanisme d'authentification). Ne rien supposer.
- **Piège** : le même email peut exister dans plusieurs domaines. Le webhook doit savoir à quel domaine il s'adresse. Proposition : une adresse de webhook (ou un secret) par domaine. À confirmer en recherche.
- Quels événements Smartlead signifient « utilisé » : à décider avec l'admin central en recherche, puis à fixer dans le plan.
- Le point d'entrée du webhook est public : il ne doit jamais renvoyer de données, ni révéler si un email existe.
- Le journal des webhooks arrive en s14 : ne pas le construire ici.

## Story s14-webhook-log — Journal des webhooks
Source: docs/prd.md

**As an** admin central **I want** to see the webhooks received and what happened to them **so that** I can check the Smartlead integration works.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Chaque webhook authentique reçu est enregistré avec sa date, son domaine, l'email désigné et son résultat : `traité`, ou `ignoré` (email absent du domaine). Un webhook non authentique est enregistré avec sa date et le résultat `refusé` seulement, sans domaine ni email.
- [ ] AC2 — L'admin central consulte le journal, du plus récent au plus ancien, et le filtre par résultat et par domaine.
- [ ] AC3 — Un membre de domaine n'a pas accès au journal : l'écran n'est pas proposé et le serveur refuse.

### Dependencies
s13-smartlead-webhook.

### Agentic notes
- Un webhook refusé n'est pas authentique : rien de son contenu n'est enregistré (AC1), pour ne jamais stocker une donnée non vérifiée.
- Accès réservé à l'admin central, comme le dit le PRD.
- Durée de conservation non définie par le PRD : tout garder en V1 (volumes faibles).

## Story s15-smartlead-push — Envoi de contacts vers Smartlead
Source: docs/prd.md

**As an** admin central or domain admin **I want** to push selected contacts of a domain into a Smartlead campaign **so that** I don't copy them by hand into Smartlead.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Un admin choisit des contacts (une liste, ou une sélection filtrée) et une campagne Smartlead, puis les envoie : les contacts sont ajoutés à la campagne dans Smartlead.
- [ ] AC2 — Les contacts dont le statut de validité n'est pas `valide` sont exclus de l'envoi, et leur nombre est affiché.
- [ ] AC3 — Si Smartlead renvoie une erreur, elle est affichée, et le résumé indique combien de contacts ont été envoyés et combien ont échoué.
- [ ] AC4 — Un admin de domaine ne peut envoyer que des contacts de son domaine, et un user de domaine ne peut pas envoyer : le serveur refuse.
- [ ] AC5 — Un admin de domaine ne se voit proposer, et ne peut alimenter, que les campagnes dont le nom commence exactement par le code de son domaine entre crochets, `[CODE]` (par exemple `[AWN] …` ; `[AW]` et `[AWN]` sont deux codes distincts) : le serveur refuse les autres. L'admin central voit toutes les campagnes.

### Dependencies
s09-verify-emails (statut `valide`).

### Agentic notes
- **Risque (complexité 4)** : brique intégration externe, API Smartlead. Vérifier en recherche l'API réelle (ajout de leads à une campagne, liste des campagnes, limites, authentification). Ne rien supposer ; si l'API ne le permet pas, la story s'arrête et revient à l'humain.
- L'envoi ne change pas le statut d'usage : c'est le webhook de s13 qui passe un contact à `utilisé` (règle du PRD).
- Clé d'API Smartlead : jusqu'à s17, une seule clé dans `.env.local`. s17 la passe par domaine, saisie par l'admin central, et désactive l'envoi pour un domaine sans clé. Jamais en clair dans le dépôt.
- Exclusion des contacts non `valide` (AC2) et droit d'envoi réservé aux admins (AC4) : règles validées par l'admin central le 06/12/2026, pour protéger la réputation d'envoi.
- Ne jamais appeler la vraie API Smartlead dans les tests : la simuler.
- Transition jusqu'à s19 : même pour un compte qui ne sert qu'un domaine, l'admin de ce domaine ne voit que les campagnes préfixées `[CODE]`. s19 AC7 lève cette limite.

## Story s16-dashboard — Dashboard de compteurs
Source: docs/prd.md

**As an** admin central or domain member **I want** a dashboard with simple counters **so that** I know how many emails I have, valid or not, used or not.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — L'admin central voit, pour chaque domaine, le nombre total de contacts.
- [ ] AC2 — Le dashboard affiche le nombre de contacts par statut de validité.
- [ ] AC3 — Le dashboard affiche le nombre de contacts utilisés et non utilisés.
- [ ] AC4 — Un membre de domaine ne voit que les compteurs de son domaine. L'admin central voit le total global et le détail par domaine.

### Dependencies
s09-verify-emails, s13-smartlead-webhook.

### Agentic notes
- Le choix de domaine ne propose que les domaines actifs : utiliser la lecture partagée de s26 (AC5), un domaine archivé n'y apparaît jamais (intention i001).
- Des compteurs seulement : l'historique en courbe arrive en s25, et l'export PDF est hors périmètre. Le détail du dashboard sera défini plus tard par un intent.
- Les compteurs sont calculés à partir des mêmes données que la liste des contacts (s08), sous la règle de s06.
- C'est l'écran qui porte le signal de l'hypothèse du PRD.

## Story s17-smartlead-config — Configuration Smartlead par domaine
Source: docs/prd.md

**As an** admin central **I want** to set a Smartlead API key per domain and test it **so that** each domain uses its own Smartlead account, and a domain without a key still works.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — L'admin central saisit une clé Smartlead pour un domaine et lance un test : une clé valide est enregistrée et le test affiche « connexion réussie » ; une clé refusée par Smartlead affiche une erreur.
- [ ] AC2 — Une fois enregistrée, la clé n'est plus jamais affichée en entier : l'écran n'en montre que les 4 derniers caractères.
- [ ] AC3 — La même clé peut être saisie pour plusieurs domaines.
- [ ] AC4 — Pour un domaine sans clé, l'envoi vers Smartlead (s15) n'est pas proposé, un message indique qu'aucune clé n'est configurée, et le serveur refuse l'envoi sans erreur technique.
- [ ] AC5 — Un membre de domaine n'a pas accès à la configuration Smartlead : l'écran n'est pas proposé et le serveur refuse.

### Dependencies
s15-smartlead-push.

### Agentic notes
- Le choix de domaine ne propose que les domaines actifs : utiliser la lecture partagée de s26 (AC5), un domaine archivé n'y apparaît jamais (intention i001).
- Décision de l'admin central (06/12/2026) : pour l'instant, l'admin central configure tout Smartlead. Les admins de domaine ne gèrent pas les comptes.
- La clé est un secret par domaine : stockage chiffré en base (ou coffre de secrets selon l'architecture), jamais renvoyée au navigateur après enregistrement.
- Toutes les fonctions par API Smartlead (s15, s19, s20, s22) passent par une seule vérification « ce domaine a-t-il une clé ? ». Les webhooks (s13, s18) n'ont pas besoin de clé et restent actifs.
- PRD : un pilote doit fonctionner avec l'offre light de Smartlead, sans clé. L'absence de clé n'est jamais une erreur.
- Remplace la clé unique de `.env.local` utilisée par s15.
- Ne jamais appeler la vraie API Smartlead dans les tests : la simuler.

## Story s18-smartlead-engagement — Réponses, bounces et désinscriptions Smartlead
Source: docs/prd.md

**As an** admin central or domain member **I want** Smartlead replies, bounces and unsubscribes to update the contact's usage status **so that** I know how each contact reacted, not only that it was used.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Un webhook Smartlead authentique de réponse fait passer le contact du domaine au statut d'usage `a répondu`.
- [ ] AC2 — Un webhook Smartlead authentique de bounce fait passer le contact au statut d'usage `bounce à l'envoi`, et un webhook de désinscription au statut `désinscrit`.
- [ ] AC3 — Le statut d'usage ne recule jamais : l'ordre est `non utilisé` < `utilisé` < `a répondu` < `bounce à l'envoi` < `désinscrit`, et un webhook qui ferait reculer le statut laisse le contact inchangé.
- [ ] AC4 — Ces webhooks apparaissent dans le journal de s14 avec leur type d'événement et leur résultat.
- [ ] AC5 — La liste des contacts (s08) et le dashboard (s16) proposent et comptent les nouveaux statuts d'usage. Le compteur « utilisés » de s16 inclut les contacts `a répondu`, `bounce à l'envoi` et `désinscrit`.

### Dependencies
s13-smartlead-webhook, s14-webhook-log.

### Agentic notes
- **Risque (complexité 4)** : brique webhook entrant et intégration externe. Lire en recherche la documentation réelle des événements Smartlead (réponse, bounce, désinscription : noms, contenu, authentification). Ne rien supposer.
- Par webhook plutôt que par API : fonctionne aussi sans clé Smartlead (offre light).
- Même piège que s13 : un webhook s'adresse à un domaine, jamais à un contact d'un autre domaine (s06).
- L'ordre de AC3 est la règle proposée : à faire confirmer par l'admin central en recherche avant le plan.
- `bounce à l'envoi` ne modifie pas le statut de validité (règle du PRD : la validité vient de la vérification ou de l'import de mise à jour).

## Story s19-smartlead-campaigns — Campagnes Smartlead dans le CRM
Source: docs/prd.md

**As an** admin central or domain member **I want** to see my domain's Smartlead campaigns and their statistics in the CRM **so that** I follow my campaigns without opening Smartlead.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Pour un domaine avec une clé, les campagnes du compte Smartlead sont synchronisées et affichées avec leurs statistiques (envoyés, ouverts, réponses, bounces) et la date de la dernière synchronisation.
- [ ] AC2 — Si le compte n'est utilisé que par ce domaine, toutes ses campagnes sont rattachées au domaine. S'il est partagé par plusieurs domaines, une campagne est rattachée au domaine dont le nom commence exactement par son code entre crochets, `[CODE]` (par exemple `[AWN] Black Friday` ; `[AW]` et `[AWN]` sont deux codes distincts).
- [ ] AC3 — Une campagne d'un compte partagé sans préfixe, ou avec un code inconnu, n'est rattachée à aucun domaine : seul l'admin central la voit, dans une liste « non rattachées ».
- [ ] AC4 — Un membre de domaine ne voit que les campagnes de son domaine. L'admin central voit toutes les campagnes, filtrables par domaine.
- [ ] AC5 — Si Smartlead est indisponible ou renvoie une erreur, les dernières données connues restent affichées avec leur date, et l'erreur est visible par l'admin central.
- [ ] AC6 — Pour un domaine sans clé, l'écran des campagnes indique qu'aucune clé n'est configurée, sans erreur.
- [ ] AC7 — À partir de cette story, le choix de campagne de l'envoi (s15) suit le rattachement de AC2 et AC3 : un admin de domaine ne peut choisir et alimenter que les campagnes rattachées à son domaine, et le serveur refuse les autres.

### Dependencies
s17-smartlead-config.

### Agentic notes
- À trancher ici (question ouverte reportée de l'intention i001) : le sort des campagnes Smartlead d'un domaine archivé.
- Le choix de domaine ne propose que les domaines actifs : utiliser la lecture partagée de s26 (AC5), un domaine archivé n'y apparaît jamais (intention i001).
- **Risque (complexité 4)** : intégration externe et synchronisation régulière. Endpoints repérés dans la doc Smartlead (`GET /campaigns/`, `GET /campaigns/{id}/statistics`, pagination `limit`/`offset`) : vérifier en recherche leur contenu exact, l'authentification et les limites de requêtes. Ne rien supposer.
- Synchronisation planifiée (fréquence à fixer en plan) plus un bouton « rafraîchir ». Respecter les limites de débit de Smartlead.
- Le code de domaine est fixe (s02 AC4) : un renommage ne détache aucune campagne.
- Décision de l'admin central (06/12/2026) : rattachement par convention de nommage, pas d'association manuelle.
- Hébergement : VPS Hostinger, une tâche planifiée est possible (à poser par l'architecture).
- Ne jamais appeler la vraie API Smartlead dans les tests : la simuler.

## Story s20-contact-message-history — Historique des échanges sur la fiche contact
Source: docs/prd.md

**As an** admin central or domain member **I want** to see on a contact the emails sent to them and their replies **so that** I know the conversation without opening Smartlead.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — La fiche d'un contact affiche ses informations (email, listes, statuts, tags) et, pour chaque campagne de son domaine où il figure, les emails envoyés et ses réponses, du plus ancien au plus récent.
- [ ] AC2 — Un contact présent dans aucune campagne affiche « aucun échange ».
- [ ] AC3 — Pour un domaine sans clé, la section des échanges indique qu'aucune clé n'est configurée ; le reste de la fiche s'affiche normalement.
- [ ] AC4 — Si Smartlead est indisponible, la section affiche une erreur et le reste de la fiche s'affiche normalement.
- [ ] AC5 — Un membre de domaine ne peut pas ouvrir la fiche d'un contact d'un autre domaine : le serveur refuse.

### Dependencies
s19-smartlead-campaigns.

### Agentic notes
- Endpoint repéré : `GET /campaigns/{campaign_id}/leads/{lead_id}/message-history`. Il faut retrouver le `lead_id` Smartlead du contact (par son email dans la campagne) : à vérifier en recherche.
- Lecture seule : aucune réponse n'est envoyée depuis le CRM (l'envoi d'emails est hors périmètre).
- Lecture à l'ouverture de la fiche, sans stockage obligatoire du contenu des messages ; un cache court est possible si les limites de requêtes l'exigent.
- La fiche contact est un nouvel écran, accessible depuis la liste de s08.

## Story s21-generic-webhook — Webhooks d'une source générique
Source: docs/prd.md

**As an** admin central **I want** to configure a generic webhook source with its own field mapping **so that** another outreach tool can update usage statuses without a dedicated connector.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — L'admin central crée une source générique pour un domaine : il obtient une adresse de webhook et un secret propres à cette source.
- [ ] AC2 — L'admin central définit la correspondance : le champ qui contient l'email, le champ qui contient l'événement, et pour chaque valeur d'événement le statut d'usage visé.
- [ ] AC3 — Un webhook authentique dont l'événement a une correspondance met à jour le statut d'usage du contact du domaine, selon la règle de non-recul de s18.
- [ ] AC4 — Un webhook sans secret valide est refusé ; un webhook dont l'événement n'a pas de correspondance, ou dont le champ email manque, est ignoré et ne change rien.
- [ ] AC5 — Chaque webhook d'une source générique apparaît dans le journal de s14 avec le nom de la source et son résultat (`traité`, `ignoré`, `refusé`).

### Dependencies
s18-smartlead-engagement.

### Agentic notes
- Le choix de domaine ne propose que les domaines actifs : utiliser la lecture partagée de s26 (AC5), un domaine archivé n'y apparaît jamais (intention i001).
- **Risque (complexité 4)** : webhook entrant configurable, formats inconnus à l'avance. Le contenu reçu n'est jamais exécuté ni interprété autrement que par la correspondance définie ; un champ absent n'est jamais une erreur technique.
- Couvre Instantly, Lemlist… sans connecteur dédié (exclusion du PRD).
- Le point d'entrée est public : il ne renvoie jamais de données et ne révèle pas si un email existe (comme s13).
- Correspondance de champs : un chemin simple dans le JSON reçu (par exemple `data.email`). Pas de langage de transformation.

## Story s22-suppression-list — Liste de suppression par domaine
Source: docs/prd.md

**As an** admin central or domain admin **I want** unsubscribed and bounced contacts to be blocked in their domain and in Smartlead **so that** we never email them again from this domain.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Un contact qui passe au statut d'usage `désinscrit` ou `bounce à l'envoi` entre dans la liste de suppression de son domaine.
- [ ] AC2 — Un contact de la liste de suppression est exclu de tout envoi vers Smartlead (s15), et le nombre de contacts exclus pour cette raison est affiché.
- [ ] AC3 — Réimporter l'email d'un contact supprimé (s07, s12) ne le fait pas sortir de la liste de suppression.
- [ ] AC4 — Pour un domaine avec une clé, l'entrée dans la liste de suppression bloque aussi l'email dans Smartlead ; en cas d'échec, le contact reste supprimé dans le CRM et l'échec est visible par l'admin central, avec une nouvelle tentative possible.
- [ ] AC5 — La suppression vaut pour le domaine seulement : le même email dans un autre domaine n'est pas bloqué dans le CRM.
- [ ] AC6 — Les admins consultent la liste de suppression de leur domaine (l'admin central : de tous les domaines).

### Dependencies
s17-smartlead-config, s18-smartlead-engagement.

### Agentic notes
- **Risque (complexité 4)** : règle transverse et synchronisation externe. Vérifier en recherche ce que l'API Smartlead permet de bloquer (liste de blocage du compte, par campagne ?). **Piège** : un compte partagé par plusieurs domaines bloquerait l'email pour tous ces domaines dans Smartlead, alors que la décision du 06/12/2026 est « son domaine seulement ». Si l'API ne bloque qu'au niveau du compte, la story s'arrête et revient à l'humain.
- Sortir un contact de la liste de suppression n'est pas demandé.
- Ne jamais appeler la vraie API Smartlead dans les tests : la simuler.

## Story s23-background-import — Gros imports CSV en arrière-plan
Source: docs/prd.md

**As an** admin central or domain admin **I want** large CSV imports to run in the background with visible progress **so that** I can import tens of thousands of emails without waiting on the page.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Lancer un import (s07) crée une tâche d'import et rend la main tout de suite. La tâche passe par les états `en attente`, `en cours`, puis `terminé` ou `échoué`.
- [ ] AC2 — Pendant l'import, l'utilisateur voit la progression (lignes traitées sur le total), même après avoir quitté puis rouvert la page.
- [ ] AC3 — Une tâche interrompue (erreur, redémarrage du serveur) reprend là où elle s'était arrêtée, sans créer de doublon ni perdre de ligne.
- [ ] AC4 — Deux imports lancés en même temps dans le même domaine, avec des emails communs, ne créent jamais deux contacts pour le même email.
- [ ] AC5 — À la fin, le résumé de s07 AC5 (créés, rattachés, ignorés) est affiché sur la tâche, et la vérification de s09 est déclenchée pour les nouveaux contacts.

### Dependencies
s07-import-csv, s09-verify-emails.

### Agentic notes
- **Risque (complexité 4)** : traitement asynchrone (file d'attente, reprise, concurrence). L'unicité email-par-domaine doit être garantie par la base (contrainte d'unicité), pas seulement par le code.
- Hébergement : VPS Hostinger, un processus de fond est possible (outil de file d'attente à choisir par l'architecture).
- Volume : plusieurs dizaines de milliers de lignes par fichier.
- Les règles de s07 (doublons, emails mal formés, droits) restent valables : cette story change l'exécution, pas les règles.
- L'import de mise à jour (s12) peut réutiliser le mécanisme, mais ce n'est pas demandé ici.

## Story s24-realtime-dashboard — Dashboard en temps réel
Source: docs/prd.md

**As an** admin central or domain member **I want** the dashboard counters to update without reloading **so that** I see webhooks and imports take effect as they happen.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Quand un webhook change un statut d'usage, les compteurs du dashboard ouvert se mettent à jour sans recharger la page.
- [ ] AC2 — Quand un import ou une vérification change des contacts, les compteurs se mettent à jour sans recharger la page.
- [ ] AC3 — Un membre du domaine A ne reçoit jamais de mise à jour concernant le domaine B.
- [ ] AC4 — Après une coupure de connexion, le dashboard se reconnecte et affiche des compteurs à jour.

### Dependencies
s16-dashboard, s18-smartlead-engagement, s23-background-import.

### Agentic notes
- **Risque (complexité 4)** : temps réel et cloisonnement. Les données poussées doivent passer la même règle de s06 que les lectures : AC3 se teste en écoutant avec un membre d'un autre domaine.
- Si l'architecture retient Supabase, Realtime respecte les règles d'accès par ligne : à vérifier en recherche, ne pas le supposer.
- Un import de milliers de lignes ne doit pas envoyer des milliers de messages : regrouper les mises à jour (fréquence à fixer en plan).

## Story s25-counter-history — Historique des compteurs
Source: docs/prd.md

**As an** admin central or domain member **I want** a weekly history of the counters **so that** I see how my domains evolve over time.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Chaque semaine, une tâche planifiée enregistre pour chaque domaine un instantané des compteurs du dashboard (total, par statut de validité, par statut d'usage).
- [ ] AC2 — Le dashboard affiche ces instantanés en courbe, semaine par semaine.
- [ ] AC3 — Si la tâche n'a pas tourné une semaine, elle enregistre l'instantané à son passage suivant, et jamais deux instantanés pour la même semaine et le même domaine.
- [ ] AC4 — Un membre de domaine ne voit que l'historique de son domaine. L'admin central voit le total global et le détail par domaine.

### Dependencies
s16-dashboard, s18-smartlead-engagement.

### Agentic notes
- Hors périmètre : exports PDF, analyses croisées (PRD). Seul l'historique hebdomadaire est inclus.
- L'historique commence à la mise en production de cette story : pas de reconstitution du passé.
- Tâche planifiée sur le VPS Hostinger (mécanisme à poser par l'architecture).

## Story s26-archive-domain — Archivage et restauration d'un domaine
Source: docs/intents/i001-archive-domain.md

**As an** admin central **I want** to archive and restore a domain **so that** abandoned domains leave the list without losing their data.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — L'admin central archive un domaine après une confirmation explicite : le domaine disparaît de la liste des domaines affichée par défaut. Annuler la confirmation ne change rien.
- [ ] AC2 — Avec le filtre « archivés », la liste des domaines montre les domaines archivés, avec leur nom et leur code.
- [ ] AC3 — L'admin central restaure un domaine archivé : il réapparaît dans la liste par défaut avec le même nom, le même code et toutes ses données rattachées inchangées.
- [ ] AC4 — Créer un domaine, ou en renommer un, avec le nom (casse ignorée) ou le code d'un domaine archivé est refusé avec une erreur et ne modifie rien.
- [ ] AC5 — La lecture partagée des domaines « proposables » (celle que tout choix de domaine utilise) ne renvoie aucun domaine archivé, et renvoie de nouveau un domaine restauré.

### Dependencies
s02-manage-domains.

### Agentic notes
- Suppression douce : une colonne nullable (date d'archivage) ajoutée à `domains`. Migration additive, jamais de `DELETE` ni de migration destructrice.
- Les contraintes d'unicité de s02 portent sur tous les domaines, archivés compris (pas d'index partiel) : c'est ce qui réserve nom et code (AC4) et évite tout conflit à la restauration.
- Avec s02, cette story complète le CRUD de référence que les agents copieront (objectif template) : créer, lister, renommer, archiver, restaurer. Garder le même découpage page → Server Action → service → policy → repository → base.
- À exécuter juste après s02, avant s03.
- AC5 fixe une seule lecture des domaines actifs, dans le service des domaines : tout choix de domaine construit ensuite (s03, s07, s08, s12, s16, s17, s19, s21) l'utilise, et sa story le rappelle dans ses notes. Testée ici une fois, au niveau service.
- Les droits par rôle sur l'archivage (admin de domaine, users) sont dans s27 : ici, seul l'admin central existe.
- Lève la note de s02 « la suppression d'un domaine est hors périmètre » (décision de périmètre de l'intention i001). L'accès des membres d'un domaine archivé est traité en s27.

## Story s27-archived-domain-access — Archivage par l'admin de domaine et accès coupé
Source: docs/intents/i001-archive-domain.md

**As a** domain admin **I want** to archive my own domain, and its members to lose access while it is archived **so that** an abandoned domain is closed without losing its data.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — L'admin de domaine archive son propre domaine après une confirmation explicite. Le serveur lui refuse l'archivage d'un autre domaine et toute restauration, sans rien modifier.
- [ ] AC5 — Le serveur refuse l'archivage et la restauration à un user de domaine, sans rien modifier : seul l'admin central restaure.
- [ ] AC2 — Un membre d'un domaine archivé qui se connecte ou ouvre une page de l'application voit le message « Ce domaine est archivé » et aucune donnée du domaine.
- [ ] AC3 — Une requête faite avec l'identité d'un membre d'un domaine archivé, sur n'importe quelle table rattachée à ce domaine, ne renvoie aucune ligne et ne peut rien modifier (règle appliquée par la base).
- [ ] AC4 — Après la restauration du domaine par l'admin central, ses membres retrouvent leur accès et leurs données à l'identique.

### Dependencies
s26-archive-domain, s05-domain-admin-users, s06-domain-isolation.

### Agentic notes
- La coupure vit dans les politiques RLS (comme le cloisonnement de s06), pas seulement dans le code : la règle d'appartenance au domaine vérifie aussi que le domaine n'est pas archivé. Une seule fonction SQL réutilisée par toutes les politiques, pour que chaque future table l'hérite.
- AC3 se teste en intégration sur le Supabase temporaire de la CI, avec un vrai membre du domaine archivé.
- L'admin central n'est pas concerné par la coupure : il garde la main pour restaurer.
- À exécuter après s06.
- Reporté (question ouverte non bloquante de l'intention) : le sort des campagnes Smartlead d'un domaine archivé, à traiter avec s19.
