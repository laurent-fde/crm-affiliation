# Devis · crm-affiliation

> La règle de la formation pour afficher au client un chiffrage fait avec des agents (unité, prix, mention de l'IA) n'est pas encore publiée dans le gabarit. Ce devis affiche un forfait au livrable, calculé dans `docs/chiffrage.md`.

**Pour qui** : l'activité d'affiliation de Laurent Fassert, avec un admin central et deux domaines d'affiliation au démarrage.

**Le projet** : un outil central qui importe des emails par CSV, vérifie qu'ils existent, les classe par domaine, par statut et par tag, suit leur utilisation dans Smartlead, et délègue chaque domaine à son admin.

## Ce qui est livré

| Feature du PRD | Stories | Estimation (jours-homme) |
|---|---|---|
| Fondation : architecture, setup, CI, design system | — | 3 |
| Connexion et déconnexion (AuthN) | s01 | 1 |
| Gestion des domaines, avec un code fixe | s02 | 1 |
| Invitation par email et mot de passe oublié | s03, s04 | 4 |
| 3 rôles et gestion des users par l'admin de domaine (AuthZ) | s05 | 4 |
| Cloisonnement multi-tenant | s06 | 4 |
| Import CSV qui crée une liste, sans doublon par domaine | s07 | 2 |
| Liste des contacts filtrable | s08 | 1 |
| Vérification de l'existence et statut de validité | s09 | 4 |
| Tags sur les listes et sur les contacts | s10, s11 | 3 |
| Import CSV de mise à jour | s12 | 2 |
| Webhooks Smartlead et statut « utilisé » | s13 | 4 |
| Journal des webhooks | s14 | 2 |
| Envoi de contacts vers une campagne Smartlead | s15 | 4 |
| Dashboard de compteurs | s16 | 1 |
| Configuration Smartlead par domaine | s17 | 2 |
| Réponses, bounces et désinscriptions Smartlead | s18 | 4 |
| Campagnes Smartlead dans le CRM | s19 | 4 |
| Historique des échanges sur la fiche contact | s20 | 2 |
| Webhooks d'une source générique | s21 | 4 |
| Liste de suppression par domaine | s22 | 4 |
| Gros imports CSV en arrière-plan | s23 | 4 |
| Dashboard en temps réel | s24 | 4 |
| Historique hebdomadaire des compteurs | s25 | 2 |
| Total | 25 stories + fondation | 70 |

Montant : 26 000 € HT, forfait au livrable. La référence est de 70 jours-homme à 500 € (35 000 €) pour un développeur seul.
Délai : mise en production visée avant le 25/12/2026. Le temps de réalisation estimé est de 26,75 jours-homme avec IA (une personne à plein temps), pour 14 jours ouvrés disponibles à partir du 07/12 : l'échéance est maintenue par le porteur, en risque assumé.

Non compris dans le montant : les abonnements aux services (hébergement, base de données, vérification d'emails, envoi des emails transactionnels, Smartlead), plafonnés à 100 € par mois par le PRD.

## Ce qui est exclu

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
- Comptes Smartlead gérés par les admins de domaine : l'admin central configure tout.
- Application mobile.
- Plusieurs entreprises clientes sur la même instance : un seul business.
- Conformité RGPD : volontairement ignorée pour la V1, par décision du porteur (risque accepté).

## Le résultat attendu

1. Les 25 fonctions du périmètre tournent en production avant le 25/12/2026.
2. Un import CSV passe sans créer de doublon dans un domaine, et chaque email importé reçoit un statut de validité.
3. Un webhook Smartlead fait passer un contact à « utilisé », et c'est visible dans le dashboard.
4. Un user du domaine A ne peut voir aucun contact du domaine B.
5. Signal de l'hypothèse : 2 mois après la mise en production, 100 % des emails sont gérés dans l'outil, sans fichier tenu à côté, et les 2 admins de domaine travaillent sans demander d'extraction manuelle.

## Les risques

- **s05-domain-admin-users** : brique AuthZ. Cette story porte deux features du PRD notées 4 (les 3 rôles et la délégation à l'admin de domaine). Chaque droit est vérifié côté serveur, jamais seulement en masquant un bouton.
- **s06-domain-isolation** : brique multi-tenant, et critère de réussite n° 4 du PRD. La règle doit vivre au plus près des données, pour qu'une story future ne puisse pas l'oublier.
- **s09-verify-emails** : brique intégration externe, service payant (type ZeroBounce ou NeverBounce, à choisir à l'architecture). Sa vraie API, ses limites de débit et ses résultats possibles sont à vérifier dans sa documentation.
- **s13-smartlead-webhook** : brique webhook entrant et intégration externe. La documentation réelle des webhooks Smartlead est à lire en recherche (événements disponibles, contenu envoyé, mécanisme d'authentification).
- **s15-smartlead-push** : brique intégration externe, API Smartlead (ajout de leads à une campagne, liste des campagnes, limites, authentification). Si l'API ne le permet pas, la story s'arrête et revient à l'humain.
- **s18-smartlead-engagement** : webhooks de réponse, bounce et désinscription ; noms d'événements, contenu et authentification à lire dans la documentation Smartlead.
- **s19-smartlead-campaigns** : synchronisation régulière par l'API Smartlead, limites de requêtes et cloisonnement des campagnes par domaine.
- **s21-generic-webhook** : webhook entrant configurable, formats inconnus à l'avance ; le contenu reçu n'est jamais exécuté.
- **s22-suppression-list** : si l'API Smartlead ne bloque un email qu'au niveau du compte, un compte partagé le bloquerait pour plusieurs domaines ; la story s'arrête alors et revient à l'humain.
- **s23-background-import** : traitement asynchrone, reprise après interruption et imports simultanés sans doublon.
- **s24-realtime-dashboard** : temps réel, les mises à jour poussées doivent respecter le cloisonnement entre domaines.
