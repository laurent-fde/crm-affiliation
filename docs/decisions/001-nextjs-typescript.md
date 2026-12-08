# ADR 001 — Next.js (App Router) + TypeScript, un seul projet

- Status: accepted
- Date: 2026-12-08
- Scope: framing

## Context
Application web interne (3 rôles, multi-domaines) avec des écrans, une API pour les webhooks entrants (Smartlead, source générique) et des appels sortants (Smartlead, vérification d'emails). Échéance très courte (25/12/2026), code produit par des agents et relu par Laurent, qui lit React/TypeScript.

## Decision
Un seul projet Next.js (App Router) en TypeScript strict : pages en Server Components, mutations en Server Actions, webhooks en Route Handlers (`src/app/api/**`). Gestionnaire de paquets : pnpm.

## Considered options
- Laravel + MySQL — rejeté : Laurent le relit moins bien ; cloisonnement et temps réel à coder à la main.
- Front React (Vite) + API séparée (Express/Fastify) — rejeté : deux projets, deux déploiements, pour aucun besoin qui l'impose.

## Consequences
Une seule base de code et un seul déploiement. Les agents connaissent très bien cette stack. À surveiller : garder la logique métier hors des composants (couche services), pour qu'elle reste testable sans navigateur.
