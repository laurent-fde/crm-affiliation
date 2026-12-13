# ADR 013 — Journalisation avec pino

- Status: accepted
- Date: 2026-12-13
- Scope: framing

## Context
L'application tourne sur le VPS (ADR 004) et reçoit des webhooks Smartlead ; une panne doit laisser une trace lisible, sans jamais exposer de secret (clé d'API, jeton, mot de passe). Aucune convention de journalisation n'existait. La décision a été prise par Laurent le 2026-12-13, lors de l'interview des pistes de la leçon AG-99.

## Decision
- **Outil** : `pino`.
- **Instance** : une seule, dans `src/lib/logger.ts`.
- **Niveaux** : info, warn, error. Toute exception est tracée en error.
- **Secrets** : les champs sensibles sont masqués par l'option `redact` ; jamais de secret dans un log.
- **Installation** : dépendance ajoutée par la première story qui l'utilise ; elle vérifie aussi le réglage Next nécessaire à pino.

## Considered options
- Helper maison sur la console — rejeté : du code à écrire et maintenir pour refaire niveaux, format structuré et masquage des champs.
- `console.log` brut — rejeté : pas de niveaux, pas de format structuré, et rien n'empêche un secret d'apparaître dans un log.

## Consequences
Les logs sont structurés et filtrables par niveau, et les champs sensibles sont masqués à un seul endroit. Une dépendance de plus. À surveiller : un champ sensible nouveau doit être ajouté à la liste `redact`, et le réglage Next de pino reste à vérifier lors de l'installation.
