# User Stories — crm-affiliation

> One story = one shippable slice, written to be executed by an agent.
> Id format: `s<number>-<short-slug>` — reused in every pipeline file and in the branch name.

Ordre d'exécution : s01 → s16, dans l'ordre des numéros.

Vocabulaire commun à toutes les stories :
- **Domaine** : un domaine d'affiliation, espace isolé (multi-tenant). Toutes les données (utilisateurs de domaine, listes, contacts, tags) appartiennent à un domaine.
- **Membre de domaine** : un admin de domaine ou un user de domaine.
- **Liste** : un ensemble de contacts d'un domaine, créé par un import CSV.
- **Contact** : un email unique dans un domaine. Il peut appartenir à plusieurs listes de son domaine.
- **Statut de validité** : `à vérifier`, puis le résultat de la vérification (valide, risqué, invalide, bounce…). Calculé par l'outil, ce n'est pas un tag.
- **Statut d'usage** : `non utilisé` par défaut, `utilisé` après un webhook Smartlead. Calculé par l'outil, ce n'est pas un tag.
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
- [ ] AC1 — L'admin central crée un domaine avec un nom. Il apparaît dans la liste des domaines.
- [ ] AC2 — Créer un domaine avec un nom vide, ou un nom déjà utilisé par un autre domaine, affiche une erreur et ne crée rien.
- [ ] AC3 — L'admin central renomme un domaine. Le nouveau nom apparaît dans la liste.

### Dependencies
s01-admin-sign-in.

### Agentic notes
- La suppression d'un domaine est hors périmètre.
- L'unicité du nom ignore la casse (« Crypto » = « crypto »).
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
- Les droits sont définis à un seul endroit (une matrice rôle → actions), que les stories suivantes complètent (import réservé aux admins en s07 et s12, envoi vers Smartlead réservé aux admins en s15).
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
- Les stories s07 à s16 ajoutent des données de domaine (listes, contacts, tags, webhooks) : chacune doit se placer sous cette règle, et la revue le vérifie.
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
- Ce n'est pas l'import de s07 : aucun contact créé, aucune liste créée.
- Les valeurs de statut acceptées sont les statuts de validité de s09. Le statut d'usage ne change que par les webhooks Smartlead (s13).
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

### Dependencies
s09-verify-emails (statut `valide`).

### Agentic notes
- **Risque (complexité 4)** : brique intégration externe, API Smartlead. Vérifier en recherche l'API réelle (ajout de leads à une campagne, liste des campagnes, limites, authentification). Ne rien supposer ; si l'API ne le permet pas, la story s'arrête et revient à l'humain.
- L'envoi ne change pas le statut d'usage : c'est le webhook de s13 qui passe un contact à `utilisé` (règle du PRD).
- Clé d'API Smartlead : une par compte ou par domaine, à décider en recherche. Elle va dans `.env.local` ou dans un stockage chiffré, jamais en clair dans le dépôt.
- Exclusion des contacts non `valide` (AC2) et droit d'envoi réservé aux admins (AC4) : règles validées par l'admin central le 06/12/2026, pour protéger la réputation d'envoi.
- Ne jamais appeler la vraie API Smartlead dans les tests : la simuler.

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
- Des compteurs, pas de graphiques dans le temps ni d'export PDF (hors périmètre). Le détail du dashboard sera défini plus tard par un intent.
- Les compteurs sont calculés à partir des mêmes données que la liste des contacts (s08), sous la règle de s06.
- C'est l'écran qui porte le signal de l'hypothèse du PRD.
