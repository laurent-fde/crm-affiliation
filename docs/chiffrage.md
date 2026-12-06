# Chiffrage · crm-affiliation

## Grille

| Complexité | Jours-homme sans IA | Jours-homme avec IA | Pourquoi |
|---|---|---|---|
| 1 | 0,5 | 0,25 | CRUD trivial : un écran, aucune règle métier, un ou deux tests. |
| 2 | 1 | 0,5 | Formulaire, persistance et liste : un écran simple, peu d'états, tests courts. |
| 3 | 2 | 0,75 | Plusieurs états ou règles métier : davantage de cas à couvrir par les tests d'acceptation et à relire. |
| 4 | 4 | 1,5 | Intégration externe, droits ou multi-tenant : documentation réelle à lire, service simulé dans les tests, sécurité vérifiée côté serveur. Avec IA, c'est la relecture humaine qui coûte, pas l'écriture. |
| 5 | Interdite : à découper avant de chiffrer (règle de Zero to Prod) | — | — |

Forfaits : aucun. Chaque story est chiffrée à la grille, la fondation sur sa propre ligne.
Écart toléré au recalcul : 10 % · les stories sont toutes notées et la grille est mécanique, donc un écart plus fort ne peut venir que d'une story mal lue ou d'une note ambiguë.

## Stories

| Story | Complexité | Jours-homme sans IA | Jours-homme avec IA |
|---|---|---|---|
| Fondation | hors grille | 3 = architecture et ADR 0,5 + setup du projet, authentification et environnements 1 + CI, lint et tests 0,5 + design system en clair et sombre 1 | 1 = générateurs officiels via `/ztp-architect` et `/ztp-design-system` ; le temps humain est le choix de la stack, la validation de la direction visuelle et la vérification de la fondation |
| s01-admin-sign-in | 2 | 1 | 0,5 |
| s02-manage-domains | 2 | 1 | 0,5 |
| s03-invite-users | 3 | 2 | 0,75 |
| s04-password-reset | 3 | 2 | 0,75 |
| s05-domain-admin-users | 4 | 4 | 1,5 |
| s06-domain-isolation | 4 | 4 | 1,5 |
| s07-import-csv | 3 | 2 | 0,75 |
| s08-contacts-list | 2 | 1 | 0,5 |
| s09-verify-emails | 4 | 4 | 1,5 |
| s10-manage-tags | 3 | 2 | 0,75 |
| s11-tag-contacts | 2 | 1 | 0,5 |
| s12-csv-update-import | 3 | 2 | 0,75 |
| s13-smartlead-webhook | 4 | 4 | 1,5 |
| s14-webhook-log | 3 | 2 | 0,75 |
| s15-smartlead-push | 4 | 4 | 1,5 |
| s16-dashboard | 2 | 1 | 0,5 |
| s17-smartlead-config | 3 | 2 | 0,75 |
| s18-smartlead-engagement | 4 | 4 | 1,5 |
| s19-smartlead-campaigns | 4 | 4 | 1,5 |
| s20-contact-message-history | 3 | 2 | 0,75 |
| s21-generic-webhook | 4 | 4 | 1,5 |
| s22-suppression-list | 4 | 4 | 1,5 |
| s23-background-import | 4 | 4 | 1,5 |
| s24-realtime-dashboard | 4 | 4 | 1,5 |
| s25-counter-history | 3 | 2 | 0,75 |
| Total | 25 stories + fondation | 70 | 26,75 |

Vérification à la main :
- sans IA : complexité 2 × 5 = 5 · complexité 3 × 9 = 18 · complexité 4 × 11 = 44 · fondation 3 → 70 j
- avec IA : complexité 2 × 5 = 2,5 · complexité 3 × 9 = 6,75 · complexité 4 × 11 = 16,5 · fondation 1 → 26,75 j

TJM : 500 €. Sans IA : 70 j × 500 € = 35 000 €. Avec IA : 26,75 j × 500 € = 13 375 €.

Prix client : 26 000 € HT au forfait · placé à 58 % de l'écart entre les deux totaux ((26 000 − 13 375) ÷ (35 000 − 13 375)), la même position que le premier chiffrage : le client paie 26 % de moins qu'un dev solo pour le même livrable, et la marge (12 625 € au-dessus du temps réel) couvre le risque des onze stories notées 4, qui dépendent de services externes, du temps réel, de traitements asynchrones ou de la sécurité.

Recalcul à l'aveugle (jours-homme sans IA) : 67 j sur les 25 stories, par un sous-agent en contexte neuf (grille seule, sans chiffrage.md, devis.md ni lots.md) · total comparable (25 stories, hors fondation) : 67 j · écart : 0 %. Ligne par ligne, les 25 valeurs sont identiques.
Recalcul précédent (16 stories) : 37 j, écart 0 %.

Remarques sur les notes (aucune complexité modifiée) :
- s05 regroupe deux features du PRD notées 4 (rôles et délégation) : la note 4 est plausible, mais c'est la story la plus exposée à un dépassement. La revue des stories l'avait déjà signalé.
- s06 n'est pas surévaluée : le cloisonnement entre domaines est le critère de réussite n° 4 du PRD.
- Planning : 26,75 j avec IA, alors qu'il reste 14 jours ouvrés entre le 07/12 et le 24/12/2026. Le porteur maintient l'échéance du 25/12 pour les 25 fonctions : risque assumé, consigné ici.
