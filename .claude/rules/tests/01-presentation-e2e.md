---
paths:
  - "e2e/**"
  - "playwright.config.ts"
---
# Tests E2E — la couche présentation

- Un fichier par story, `e2e/<story-id>.spec.ts`, un seul scénario ; aucun quand un test unitaire ou d'intégration voit déjà tout ce que la story fait.
- Il vérifie un effet observé de l'extérieur : une URL atteinte, une ligne enregistrée puis relue, un vrai statut HTTP. Un libellé ou un bouton visible n'est pas une assertion E2E.
- Sélectionne par rôle accessible ou `data-testid`, jamais par un texte qui peut changer.
- Pas de matrice (rôles, routes, tailles d'écran en boucle) : chacune appartient à sa couche.
- Lancé au ship seulement (`pnpm e2e`), sur un build de production servi sur le port de la story ; comptes de test issus du seed, jamais un vrai compte.
- Une story ne modifie pas le spec d'une autre, sauf si son changement le casse légitimement : le dossier de vérification dit lequel et pourquoi.

Anchor: e2e/home.spec.ts
