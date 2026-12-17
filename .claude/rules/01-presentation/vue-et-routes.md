---
paths:
  - "src/app/**"
---
# Vue et routes

- Deux groupes de routes : `src/app/(public)/` (sans session) et `src/app/(app)/` (connecté). Adresses en français, en kebab-case (`/mot-de-passe-oublie`).
- `proxy.ts` redirige vers la page de connexion sans session ; cela ne remplace jamais la vérification de l'utilisateur et de ses droits par le service.
- Lecture : le composant serveur appelle un service. Modification : une Server Action, qui appelle un service. Pas de `fetch` du navigateur vers notre serveur.
- Route Handlers réservés aux webhooks entrants : `src/app/api/webhooks/<source>/route.ts`. Le handler parse le payload, appelle un service, mappe le résultat en statut HTTP ; il ne contient aucune règle métier.
- Formulaires : un `<form>` HTML relié à une Server Action, erreurs affichées avec `useActionState`. Pas de bibliothèque de formulaire.
- Une Server Action ne contient aucune règle : elle lit le `FormData`, appelle le service, renvoie son résultat typé ou rafraîchit la page.
- Cache : aucun par défaut ; après une modification, la Server Action rafraîchit la page concernée. Un cache seulement sur une lenteur mesurée et écrite dans le plan.
- Avant d'utiliser une API Next, lis son guide dans `node_modules/next/dist/docs/`.

Anchor: src/app/layout.tsx (provisoire, remplacée par le premier fichier de s02)
