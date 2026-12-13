# ADR 012 — Validation des entrées avec zod

- Status: accepted
- Date: 2026-12-13
- Scope: framing

## Context
Les Server Actions reçoivent des formulaires HTML (contacts, domaines, membres, configuration Smartlead, imports). Chaque entrée doit être vérifiée avant d'agir, et l'erreur rendue à l'utilisateur en français, sous forme de résultat typé (convention « Erreurs »). La décision a été prise par Laurent le 2026-12-13, lors de l'interview des pistes de la leçon AG-99.

## Decision
- **Outil** : `zod`.
- **Emplacement** : un schéma par domaine fonctionnel, dans `src/server/services/<domaine>.schema.ts`.
- **Usage** : la validation a lieu dans le service ; une entrée invalide devient un résultat typé `{ ok: false, error }` avec un message en français.
- **Limite** : l'unicité et l'intégrité restent des contraintes SQL, jamais une vérification zod.
- **Installation** : dépendance ajoutée par la première story qui l'utilise.

## Considered options
- Vérifications écrites à la main dans chaque service — rejeté : du code répétitif, des oublis faciles, et aucun type déduit de la règle.
- react-hook-form côté client — rejeté : une bibliothèque de formulaire côté navigateur, alors que les formulaires sont de simples `<form>` reliés à une Server Action ; une validation côté client seule ne protège pas le serveur.

## Consequences
Une règle d'entrée s'écrit une fois, au même endroit que le service, et le type des données validées en découle. Une dépendance de plus. À surveiller : un message d'erreur zod par défaut est en anglais, il faut donner le message français dans le schéma.
