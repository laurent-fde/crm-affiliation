# ADR 002 — Supabase Cloud pour la base, l'authentification et le temps réel

- Status: accepted
- Date: 2026-12-08
- Scope: framing

## Context
Le PRD exige : connexion par email/mot de passe, invitations, mot de passe oublié (s01, s03, s04), cloisonnement strict entre domaines (s06, critère de réussite n° 4), dashboard temps réel (s24). Budget max 100 €/mois. Préférence exprimée pour Supabase.

## Decision
Supabase Cloud : Postgres, Supabase Auth (invitation et réinitialisation natives), Row Level Security pour le cloisonnement par domaine, Realtime pour s24. Offre gratuite en développement, offre Pro en production (budget à confirmer au moment du passage en prod). Développement et tests sur un Supabase local (`supabase start`, via OrbStack).

## Considered options
- Supabase auto-hébergé sur le VPS — rejeté : sauvegardes, mises à jour et sécurité de la base à notre charge ; trop risqué avec l'échéance.
- Postgres seul + Auth.js/Lucia — rejeté : invitation, reset et temps réel à construire, et le cloisonnement reposerait sur le seul code applicatif.

## Consequences
Le cloisonnement vit dans la base (politiques RLS), donc une story ne peut pas l'oublier. La clé `service_role` contourne le RLS : elle n'est utilisée que côté serveur, dans les webhooks et les tâches de fond, jamais dans un composant. Dépendance à un fournisseur externe pour la donnée.
