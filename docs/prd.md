# PRD — crm-affiliation

## Idea validation
### Problem
Laurent lance une activité d'affiliation pour son propre business. Il a besoin de centraliser des
adresses email importées par CSV, de savoir lesquelles existent réellement, de les classer par
domaine d'activité et par qualité, et de suivre leur utilisation. Aujourd'hui, rien n'existe :
sans outil, la gestion se ferait à la main dans des fichiers CSV et des Google Sheets, sans
vision d'ensemble ni délégation possible. L'outil est le préalable pour lancer l'activité de
façon organisée.

### Target users
- **Admin central** : Laurent seul. Il voit et gère tous les domaines.
- **Admin de domaine** : gère un domaine d'affiliation (un programme ou un outil d'affiliation).
  Il ne voit que son domaine, et il invite et désactive les users de son domaine.
- **User de domaine** : exécutant rattaché à un domaine. Il ne voit que son domaine.
- Au démarrage : 2 domaines, avec 1 admin et 1 user chacun.

### Hypothesis to verify
Un outil central, avec un dashboard et une délégation par domaine, remplace complètement la
gestion à la main (fichiers, Google Sheets) et suffit pour piloter l'activité d'affiliation.

Signal : 2 mois après la mise en production, 100 % des emails sont gérés dans l'outil, sans
aucun fichier tenu à côté. Le dashboard répond seul à « combien d'emails par domaine, valides,
utilisés, non utilisés ». Les 2 admins de domaine travaillent sans demander d'extraction manuelle
à l'admin central.

Non vérifiée avant de construire : le besoin est réel, mais rien n'existe encore.

## Starting point
- Situation: new project
- Product type: web application

## Reference
La gestion de listes de Brevo, en version basique : des listes de contacts organisées et taguées.
Nous ne reprenons pas l'envoi d'emails ni les campagnes. L'envoi reste le rôle de Smartlead.

## Perimeter
### In scope (core loop)
| Feature | Complexity (1-5) | Why this score |
|---|---|---|
| Connexion et déconnexion par email et mot de passe (AuthN) | 2 | Formulaire et session, via le fournisseur d'authentification |
| Invitation des utilisateurs par email et réinitialisation du mot de passe oublié | 3 | Plusieurs états (invité, actif), liens à usage unique, service d'envoi d'emails |
| 3 rôles aux droits différents : admin central, admin de domaine, user de domaine (AuthZ) | 4 | Rôles, droits vérifiés côté serveur |
| Cloisonnement multi-tenant : chaque domaine est un espace isolé, ses membres ne voient aucune donnée d'un autre domaine | 4 | Isolation des données entre espaces |
| Gestion des domaines : l'admin central crée et renomme les domaines. Chaque domaine reçoit à sa création un code court et fixe, qui ne change plus (il sert de préfixe des campagnes Smartlead) | 2 | Formulaire, persistance, liste |
| Gestion des users par l'admin de domaine : il invite et désactive les users de son propre domaine, sans passer par l'admin central | 4 | Délégation de droits, limitée à son domaine |
| Import CSV dans un domaine, qui crée une liste. Élimination des doublons : un email n'existe qu'une fois par domaine. S'il réapparaît, il est rattaché à la nouvelle liste sans être recréé. Le même email peut exister dans des domaines différents, comme des contacts distincts | 3 | Lecture de fichier, règle de doublons, erreurs d'import |
| Vérification de l'existence de chaque email via un service externe (type ZeroBounce ou NeverBounce) | 4 | Dépendance à un service extérieur |
| Statut de validité de chaque email (valide, risqué, invalide, bounce…), déduit automatiquement du résultat de la vérification | 2 | Correspondance directe avec le résultat du service |
| Gestion des tags : créer, renommer, modifier, supprimer, et poser des tags sur les listes et sur les emails. Les tags (étiquettes libres) sont distincts des statuts (calculés par l'outil) | 3 | Deux cibles (listes et emails), cycle de vie complet |
| Import CSV de mise à jour : corriger le statut ou les tags d'emails déjà présents | 3 | Rapprochement avec l'existant, règles de mise à jour |
| Réception des webhooks Smartlead : un webhook fait passer un contact au statut d'usage « utilisé » | 4 | Intégration externe, webhook entrant |
| Journal des webhooks : l'admin central consulte les webhooks reçus et leur résultat (traité, ignoré, refusé) | 3 | Plusieurs états, historique |
| Envoi de contacts vers Smartlead : pousser des contacts d'un domaine dans une campagne Smartlead. Désactivé, sans erreur, si le domaine n'a pas de clé d'API Smartlead | 4 | Intégration externe (API Smartlead) |
| Dashboard avec des compteurs simples : emails par domaine, par validité, utilisés ou non. Vue globale pour l'admin central, vue de son domaine pour les autres. Le détail sera défini plus tard | 2 | Agrégats simples |
| Liste des contacts filtrable par domaine, liste, tag et statut | 2 | Liste filtrable |
| Configuration Smartlead par domaine : l'admin central saisit une clé d'API par domaine (un même compte peut servir plusieurs domaines) et teste la connexion. Sans clé, les fonctions qui utilisent l'API sont désactivées et le signalent, sans planter | 3 | Secret par domaine, test de connexion, fonctions désactivables |
| Retour des statistiques Smartlead : les réponses, bounces et désinscriptions enrichissent le statut d'usage des contacts | 4 | Intégration externe (webhooks ou API Smartlead), plusieurs nouveaux états |
| Campagnes Smartlead dans le CRM : liste et statistiques des campagnes de chaque domaine, synchronisées par l'API. Si un compte est partagé par plusieurs domaines, le code du domaine en préfixe du nom de campagne la rattache ; sinon toutes les campagnes du compte vont à son domaine. Les campagnes non rattachées sont visibles par l'admin central | 4 | Intégration externe, synchronisation régulière, limites de requêtes, cloisonnement par domaine |
| Historique des échanges sur la fiche contact : emails envoyés et réponses, lus dans Smartlead | 3 | Lecture API par contact, affichage d'un fil |
| Webhooks d'une source générique : une adresse configurable par l'admin central, avec la correspondance des champs vers le statut d'usage | 4 | Webhook entrant configurable, authentification et formats variables |
| Liste de suppression par domaine : un email désinscrit ou en bounce est bloqué dans son domaine et synchronisé avec Smartlead | 4 | Règle métier transverse, synchronisation avec un service externe |
| Gros imports CSV en arrière-plan : file d'attente, progression visible, reprise en cas d'erreur | 4 | Traitement asynchrone, plusieurs états, reprise |
| Dashboard en temps réel : les compteurs se mettent à jour sans recharger la page quand un webhook arrive | 4 | Temps réel, cloisonnement entre domaines sur les mises à jour poussées |
| Historique des compteurs : un instantané par semaine et par domaine, affiché en courbe | 3 | Tâche planifiée, stockage des instantanés |

Scale: 1 trivial CRUD · 2 form + persistence + list · 3 business logic / several states · 4 integrations, payments, roles · 5 real-time, migrations, external systems. A 5 is an out-of-scope candidate — keep it only if it IS the core value.

### Out of scope
- Envoi d'emails depuis l'outil : c'est le rôle de Smartlead.
- Connecteurs dédiés à d'autres outils (Instantly, Lemlist…) : la source générique de webhooks les couvre.
- Export CSV.
- Rôles fins et permissions personnalisées au-delà des 3 rôles.
- Inscription publique : un compte n'existe que sur invitation.
- Suppression de domaines.
- Saisie manuelle de contacts un par un : uniquement par import CSV.
- Édition de la qualité ou du statut email par email dans l'interface : la correction passe par l'import CSV de mise à jour.
- Suivi des commissions et des paiements d'affiliation.
- Rapports avancés (exports PDF, analyses croisées) : seul l'historique hebdomadaire des compteurs est inclus.
- Comptes Smartlead gérés par les admins de domaine : pour l'instant, l'admin central configure tout.
- Application mobile.
- Plusieurs entreprises clientes sur la même instance : un seul business.
- Conformité RGPD (suppression sur demande, registre, hébergement imposé) : hors sujet pour la V1, voir Constraints.

### Differentiation
Sans objet : rien n'existe aujourd'hui, l'outil remplace une gestion manuelle qui n'a pas encore commencé.

## Constraints
- Délai : en production avant le 25/12/2026, soit environ 2 semaines et demie.
- Budget : 100 € par mois maximum, hébergement et service de vérification compris.
- Volume : environ 10 000 emails au maximum sur les 3 premiers mois, puis davantage à terme.
- Hébergement existant : un VPS Hostinger.
- Préférence : Supabase pour la base de données et l'authentification. À trancher par `/ztp-architect`.
- Dépendances externes : un service de vérification d'emails (à choisir), un service d'envoi d'emails transactionnels pour les invitations et les mots de passe (à choisir), les webhooks et l'API de Smartlead.
- Smartlead : l'offre avec accès à l'API est nécessaire pour les fonctions par API. Elles restent facultatives : un pilote doit fonctionner avec l'offre light, sans clé d'API.
- Programme Ultra (Cohorte) : le périmètre porte les briques AuthN, AuthZ et intégration externe, plus multi-tenant, webhook entrant et fichiers (import CSV). Au moins 4 features notées 4.
- RGPD : volontairement ignoré pour la V1, par décision du porteur. C'est un risque accepté, pas une exigence : les emails de personnes en Europe restent des données personnelles au sens de la loi.

## Success criteria
1. Les 25 fonctions du périmètre tournent en production avant le 25/12/2026.
2. Un import CSV passe sans créer de doublon dans un domaine, et chaque email importé reçoit un statut de validité.
3. Un webhook Smartlead fait passer un contact à « utilisé », et c'est visible dans le dashboard.
4. Un user du domaine A ne peut voir aucun contact du domaine B.
5. Signal de l'hypothèse : 2 mois après la mise en production, 100 % des emails sont gérés dans l'outil, sans fichier tenu à côté, et les 2 admins de domaine travaillent sans demander d'extraction manuelle.
