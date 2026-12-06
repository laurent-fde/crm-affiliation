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
| Total | 16 stories + fondation | 40 | 15,5 |

Vérification à la main :
- sans IA : complexité 2 × 5 = 5 · complexité 3 × 6 = 12 · complexité 4 × 5 = 20 · fondation 3 → 40 j
- avec IA : complexité 2 × 5 = 2,5 · complexité 3 × 6 = 4,5 · complexité 4 × 5 = 7,5 · fondation 1 → 15,5 j

TJM : 500 €. Sans IA : 40 j × 500 € = 20 000 €. Avec IA : 15,5 j × 500 € = 7 750 €.

Prix client : 15 000 € HT au forfait · placé à 59 % de l'écart entre les deux totaux ((15 000 − 7 750) ÷ (20 000 − 7 750)) : le client paie 25 % de moins qu'un dev solo pour le même livrable, et la marge (7 250 € au-dessus du temps réel) couvre le risque des cinq stories notées 4, qui dépendent toutes de services externes ou de la sécurité.

Recalcul à l'aveugle (jours-homme sans IA) : 37 j sur les 16 stories, par un sous-agent en contexte neuf (grille seule, sans chiffrage.md ni devis.md) · total comparable (16 stories, hors fondation) : 37 j · écart : 0 %. Ligne par ligne, les 16 valeurs sont identiques.

Remarques sur les notes (aucune complexité modifiée) :
- s05 regroupe deux features du PRD notées 4 (rôles et délégation) : la note 4 est plausible, mais c'est la story la plus exposée à un dépassement. La revue des stories l'avait déjà signalé.
- s06 n'est pas surévaluée : le cloisonnement entre domaines est le critère de réussite n° 4 du PRD.
- Planning : 15,5 j avec IA, alors qu'il reste 14 jours ouvrés entre le 07/12 et le 24/12/2026. L'échéance du 25/12 du PRD est donc tendue dès le chiffrage.
