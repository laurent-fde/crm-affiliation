# User Stories — crm-affiliation

> One story = one shippable slice, written to be executed by an agent.
> Id format: `s<number>-<short-slug>` — reused in every pipeline file and in the branch name.

Ordre d'exécution : s01 → s02 → s03 → s04 → s05 → s06 → s07 → s08 → s09 → s10 → s11.

Vocabulaire commun à toutes les stories :
- **Domaine** : un domaine d'affiliation. Toutes les données (listes, contacts, tags) appartiennent à un domaine.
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
- Pas d'inscription publique : le compte admin central est créé une fois par une commande ou un seed documenté. Aucun formulaire « créer un compte ».
- PRD : préférence Supabase pour l'authentification, à trancher par l'architecture. Ne pas coder l'authentification à la main si le fournisseur retenu la fournit.
- Les secrets (clés du fournisseur d'auth) vont dans `.env.local`, jamais dans un fichier versionné.
- La page d'accueil peut rester vide : le dashboard arrive en s11.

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
- La suppression d'un domaine n'est pas dans le PRD : ne pas l'implémenter.
- L'unicité du nom ignore la casse (« Crypto » = « crypto »).
- Toutes les tables créées ensuite porteront une référence au domaine : c'est la base du cloisonnement en s03.

## Story s03-domain-users — Utilisateurs de domaine et cloisonnement
Source: docs/prd.md

**As an** admin central **I want** to create a domain admin or a domain user attached to one domain **so that** I can delegate a domain while each person sees only their own.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — L'admin central crée un utilisateur avec un email, un mot de passe initial, un rôle (admin de domaine ou user de domaine) et un domaine. L'utilisateur apparaît dans la liste des utilisateurs de ce domaine.
- [ ] AC2 — L'utilisateur créé se connecte, et ne voit dans la liste des domaines que le sien.
- [ ] AC3 — Un admin de domaine ou un user de domaine qui demande une donnée d'un autre domaine (en changeant un identifiant dans l'URL ou en appelant directement le serveur) reçoit un refus et aucune donnée.
- [ ] AC4 — Un admin de domaine ou un user de domaine ne peut ni créer de domaine ni créer d'utilisateur : les écrans ne sont pas proposés et le serveur refuse l'action.
- [ ] AC5 — Créer un utilisateur avec un email déjà utilisé affiche une erreur et ne crée rien.

### Dependencies
s02-manage-domains.

### Agentic notes
- **Risque (complexité 4)** : c'est le critère de réussite n° 4 du PRD (« un user du domaine A ne voit aucun contact du domaine B »). Le cloisonnement doit être appliqué côté serveur ou base de données (par exemple des règles d'accès par ligne si l'architecture retient Supabase), jamais seulement en masquant des éléments d'interface.
- Chaque story suivante doit respecter ce cloisonnement : la règle d'accès écrite ici est celle que s04 à s11 réutilisent.
- Un utilisateur de domaine est rattaché à un seul domaine. Les rôles fins sont hors périmètre.
- Au démarrage : 2 domaines, chacun avec 1 admin et 1 user.
- Différence entre admin de domaine et user de domaine dans la V1 : seulement l'import CSV (voir s04 et s09). Tout le reste est identique. **Hypothèse à confirmer en revue des stories.**

## Story s04-import-csv — Import CSV d'une liste dans un domaine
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
s03-domain-users.

### Agentic notes
- Comparaison des emails : sans tenir compte de la casse ni des espaces autour (`Jean@X.com ` = `jean@x.com`).
- Un CSV contient d'autres colonnes possibles : seule la colonne email est exigée. Si plusieurs colonnes sont candidates, l'utilisateur choisit laquelle. Les autres colonnes ne sont pas stockées en V1 (le PRD n'en parle pas).
- Volume : environ 10 000 emails au total sur 3 mois. Un fichier de plusieurs milliers de lignes doit passer sans délai d'attente du serveur.
- La vérification des emails arrive en s06 : ici, tout nouveau contact reste `à vérifier`.
- Qui importe (admin central et admin de domaine, pas le user) : **hypothèse à confirmer en revue des stories.**

## Story s05-contacts-list — Liste des contacts filtrable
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
s04-import-csv.

### Agentic notes
- Le filtre par tag arrive en s07 et s08 : prévoir l'emplacement, ne pas l'implémenter ici.
- Pagination nécessaire : plusieurs milliers de contacts par domaine.
- Le cloisonnement de s03 s'applique à la requête côté serveur, pas seulement à l'affichage.
- Aucun export CSV (hors périmètre).

## Story s06-verify-emails — Vérification de l'existence des emails
Source: docs/prd.md

**As an** admin central **I want** every imported email to be verified by an external service **so that** each contact gets a validity status.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Après un import, les contacts `à vérifier` sont envoyés au service de vérification, et chacun reçoit le statut correspondant au résultat (valide, risqué, invalide…).
- [ ] AC2 — Un contact déjà vérifié n'est pas renvoyé au service quand il est rattaché à une nouvelle liste.
- [ ] AC3 — Si le service est indisponible ou renvoie une erreur, les contacts concernés restent `à vérifier`, l'erreur est visible par l'admin central, et une nouvelle tentative est possible.
- [ ] AC4 — La correspondance entre les résultats du service et les statuts de l'outil est définie à un seul endroit, et chaque résultat possible du service y a un statut.

### Dependencies
s04-import-csv, s05-contacts-list (pour voir les statuts).

### Agentic notes
- **Risque (complexité 4)** : dépendance à un service externe payant (type ZeroBounce ou NeverBounce, à choisir à l'architecture). Vérifier sa vraie API, ses limites de débit et ses résultats possibles dans sa documentation, ne pas les supposer.
- Budget du PRD : 100 €/mois au total, hébergement compris. Ne jamais vérifier deux fois le même contact (AC2), et ne jamais appeler le service réel dans les tests : le simuler.
- Volume : des milliers d'emails par import. Le service fonctionne souvent par lots asynchrones (envoi puis récupération du résultat plus tard) : à confirmer en recherche.
- La clé d'API va dans `.env.local`.
- Un même email présent dans deux domaines est deux contacts : il est vérifié deux fois. Optimisation hors V1.

## Story s07-manage-tags — Gestion des tags et tags de listes
Source: docs/prd.md

**As a** domain member or admin central **I want** to create, rename and delete tags and put them on lists **so that** I can label my lists freely.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Un utilisateur crée un tag avec un nom dans un domaine. Il apparaît dans la liste des tags du domaine.
- [ ] AC2 — Créer un tag avec un nom vide, ou déjà utilisé dans le même domaine, affiche une erreur et ne crée rien.
- [ ] AC3 — Renommer un tag change son nom partout où il est posé.
- [ ] AC4 — Supprimer un tag le retire de toutes les listes et de tous les contacts où il était posé.
- [ ] AC5 — Un utilisateur pose un tag sur une liste et l'en retire. Filtrer les listes par tag n'affiche que les listes qui le portent.

### Dependencies
s05-contacts-list.

### Agentic notes
- Les tags appartiennent à un domaine : un domaine ne voit jamais les tags d'un autre. **Hypothèse à confirmer en revue des stories.**
- « Modifier un tag » du PRD = le renommer. Pas de couleur ni de description en V1.
- Les tags sont distincts des statuts : un statut n'est jamais modifiable via l'écran des tags.
- AC4 couvre déjà les contacts : le modèle doit prévoir les tags de contacts, même si leur pose arrive en s08.

## Story s08-tag-contacts — Tags sur les contacts
Source: docs/prd.md

**As a** domain member or admin central **I want** to put tags on contacts and filter by them **so that** I can segment contacts beyond their list.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Un utilisateur sélectionne un ou plusieurs contacts dans la liste des contacts et leur pose un tag existant de leur domaine.
- [ ] AC2 — Un utilisateur retire un tag d'un ou plusieurs contacts sélectionnés.
- [ ] AC3 — Filtrer la liste des contacts par tag n'affiche que les contacts qui le portent.

### Dependencies
s07-manage-tags.

### Agentic notes
- Poser un tag ne modifie ni le statut de validité ni le statut d'usage.
- Sélection multiple nécessaire : quelques centaines de contacts à la fois doivent pouvoir être tagués.
- L'édition du statut contact par contact reste hors périmètre : seuls les tags se posent à la main.

## Story s09-csv-update-import — Import CSV de mise à jour
Source: docs/prd.md

**As an** admin central or domain admin **I want** to import a CSV that corrects the validity status or tags of existing contacts **so that** I can fix their quality without editing them one by one.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Un CSV de mise à jour avec une colonne email et une colonne statut change le statut de validité des contacts existants du domaine.
- [ ] AC2 — Un CSV de mise à jour avec une colonne email et une colonne tags pose ces tags sur les contacts existants du domaine. Un tag inconnu est créé dans le domaine.
- [ ] AC3 — Un email absent du domaine n'est pas créé, et il est compté dans le résumé comme ignoré.
- [ ] AC4 — Une valeur de statut inconnue laisse le contact inchangé, et la ligne est signalée dans le résumé.
- [ ] AC5 — Un user de domaine ne peut pas lancer un import de mise à jour : l'écran n'est pas proposé et le serveur refuse l'action.

### Dependencies
s06-verify-emails (les statuts existent), s08-tag-contacts.

### Agentic notes
- Ce n'est pas l'import de s04 : aucun contact créé, aucune liste créée.
- Les valeurs de statut acceptées sont celles de la correspondance unique de s06.
- Un statut corrigé à la main ne doit pas être écrasé par une nouvelle vérification (s06 AC2 ne renvoie déjà pas un contact vérifié).
- Retirer des tags par CSV n'est pas demandé : le CSV ajoute des tags.

## Story s10-smartlead-webhook — Webhooks Smartlead et statut « utilisé »
Source: docs/prd.md

**As an** admin central **I want** Smartlead webhooks to mark contacts as used **so that** I know which contacts have been used without tracking them by hand.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Un webhook Smartlead authentique qui désigne un email d'un domaine fait passer ce contact au statut d'usage `utilisé`.
- [ ] AC2 — Un webhook qui ne prouve pas qu'il vient de Smartlead (secret absent ou faux) est refusé et ne change rien.
- [ ] AC3 — Un webhook qui désigne un email absent du domaine ne crée aucun contact et est enregistré comme ignoré.
- [ ] AC4 — Recevoir deux fois le même webhook laisse le contact `utilisé`, sans erreur.
- [ ] AC5 — Un webhook rattaché au domaine A ne modifie jamais un contact du domaine B, même si le même email existe dans les deux.

### Dependencies
s05-contacts-list (pour voir le statut d'usage).

### Agentic notes
- **Risque (complexité 4)** : intégration externe. Lire la documentation réelle des webhooks Smartlead en recherche (événements disponibles, contenu envoyé, mécanisme d'authentification). Ne rien supposer.
- **Piège** : le même email peut exister dans plusieurs domaines. Le webhook doit savoir à quel domaine il s'adresse. Proposition : une adresse de webhook (ou un secret) par domaine. À confirmer en recherche.
- Quels événements Smartlead signifient « utilisé » : à décider avec l'admin central en recherche, puis à fixer dans le plan.
- Le point d'entrée du webhook est public : il ne doit jamais renvoyer de données, ni révéler si un email existe.
- Autres sources de webhooks et envoi vers Smartlead : hors périmètre.

## Story s11-dashboard — Dashboard de compteurs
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
s06-verify-emails, s10-smartlead-webhook.

### Agentic notes
- Des compteurs, pas de graphiques dans le temps ni d'export PDF (hors périmètre). Le détail du dashboard sera défini plus tard par un intent.
- Les compteurs doivent être exacts : ils sont calculés à partir des mêmes données que la liste des contacts (s05), avec le même cloisonnement.
- C'est l'écran qui porte le signal de l'hypothèse du PRD.
