# Devis · crm-affiliation

> La règle de la formation pour afficher au client un chiffrage fait avec des agents (unité, prix, mention de l'IA) n'est pas encore publiée dans le gabarit. Ce devis affiche un forfait au livrable, calculé dans `docs/chiffrage.md`.

**Pour qui** : l'activité d'affiliation de Laurent Fassert, avec un admin central et deux domaines d'affiliation au démarrage.

**Le projet** : un outil central qui importe des emails par CSV, vérifie qu'ils existent, les classe par domaine, par statut et par tag, suit leur utilisation dans Smartlead, et délègue chaque domaine à son admin.

## Ce qui est livré

| Feature du PRD | Stories | Estimation (jours-homme) |
|---|---|---|
| Fondation : architecture, setup, CI, design system | — | 3 |
| Connexion et déconnexion (AuthN) | s01 | 1 |
| Gestion des domaines | s02 | 1 |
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
| Total | 16 stories + fondation | 40 |

Montant : 15 000 € HT, forfait au livrable. La référence est de 40 jours-homme à 500 € (20 000 €) pour un développeur seul.
Délai : mise en production visée avant le 25/12/2026. Le temps de réalisation estimé est de 15,5 jours-homme avec IA (une personne à plein temps), pour 14 jours ouvrés disponibles à partir du 07/12 : l'échéance est tendue.

Non compris dans le montant : les abonnements aux services (hébergement, base de données, vérification d'emails, envoi des emails transactionnels, Smartlead), plafonnés à 100 € par mois par le PRD.

## Ce qui est exclu

- Envoi d'emails depuis l'outil : c'est le rôle de Smartlead.
- Autres sources de webhooks que Smartlead.
- Export CSV.
- Rôles fins et permissions personnalisées au-delà des 3 rôles.
- Inscription publique : un compte n'existe que sur invitation.
- Suppression de domaines.
- Saisie manuelle de contacts un par un : uniquement par import CSV.
- Édition de la qualité ou du statut email par email dans l'interface : la correction passe par l'import CSV de mise à jour.
- Suivi des commissions et des paiements d'affiliation.
- Rapports avancés (graphiques dans le temps, exports PDF).
- Application mobile.
- Plusieurs entreprises clientes sur la même instance : un seul business.
- Conformité RGPD : volontairement ignorée pour la V1, par décision du porteur (risque accepté).

## Le résultat attendu

1. Les 16 fonctions du périmètre tournent en production avant le 25/12/2026.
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
