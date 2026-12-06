# Lots · crm-affiliation

Prérequis : la fondation (architecture, setup, CI, design system), posée au jalon 04.

## Lot initial
s01-admin-sign-in, s02-manage-domains, s03-invite-users, s04-password-reset, s05-domain-admin-users, s06-domain-isolation, s07-import-csv, s08-contacts-list, s09-verify-emails, s13-smartlead-webhook, s15-smartlead-push, s16-dashboard

Pourquoi : l'idée, c'est que 100 % des emails sont gérés dans l'outil, sans fichier à côté, ce qui est le but du jeu. C'est pour ça que c'est ce lot : il vaut mieux le gérer de cette façon-là, pour avoir un MVP plus réaliste.

Sortie : en production, l'admin du domaine importe un CSV, les emails sont vérifiés par un outil externe, il envoie les emails valides dans une campagne Smartlead, et le dashboard montre lesquels ont été utilisés.

Ordre de livraison (dépendances de `docs/stories.md`) :
- Jalon 05 : s01, puis s02 → s03 → s04 → s05 enchaînées.
- Ensuite : s06 → s07 → s08 → s09, puis s13, s15, s16.

Point ouvert : le backlog compte exactement 5 stories de complexité 4 (s05, s06, s09, s13, s15). s05 est imposée au jalon 05 par les dépendances, il en reste donc 4 pour le jalon 06. Question à poser au coach : une complexité 4 livrée au jalon 05 compte-t-elle pour le jalon 06 ?

## Lots supplémentaires (optionnels)
Lot 2 · Tags et corrections : s10-manage-tags, s11-tag-contacts, s12-csv-update-import
Lot 3 · Supervision : s14-webhook-log
