# ADR 006 — Tests : Vitest (unitaire et intégration sur un Supabase local), Playwright (E2E)

- Status: accepted, superseded in part by ADR 014 (lieu des tests d'intégration et de l'E2E : la CI, plus le poste)
- Date: 2026-12-08
- Scope: framing

## Context
La méthode demande des tests d'acceptation figés, la couche persistance testée sur une vraie base, et un E2E pour les stories avec une interface.

## Decision
Vitest pour les tests unitaires (services, avec les repositories simulés) et les tests d'intégration (repositories et politiques RLS sur le Supabase local). Playwright (Chromium) pour l'E2E, lancé une fois au moment du ship.

## Considered options
- Jest — rejeté : plus lent et moins bien intégré à TypeScript et ESM.
- Cypress — rejeté : moins adapté au multi-onglet et au multi-utilisateur, dont on a besoin pour tester le cloisonnement.

## Consequences
Les tests d'intégration ont besoin de `supabase start`, donc d'OrbStack ou de Docker sur la machine. Un test focused se lance avec `pnpm vitest run <fichier>`.
