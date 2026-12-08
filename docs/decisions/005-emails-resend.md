# ADR 005 — E-mails transactionnels : Resend, branché en SMTP sur Supabase Auth

- Status: superseded by ADR 007
- Date: 2026-12-08
- Scope: framing

## Context
Invitations (s03, s05) et réinitialisations de mot de passe (s04) partent par email. Le SMTP intégré de Supabase est limité à un très faible débit et n'est pas prévu pour la production.

## Decision
Resend, configuré comme SMTP personnalisé de Supabase Auth. Les gabarits d'emails restent ceux de Supabase Auth, personnalisés. En local, les emails sont captés par l'outil de test d'emails fourni par `supabase start`.

## Considered options
- Brevo — rejeté de peu : convient aussi ; Resend est plus simple à configurer et mieux connu des agents.
- SMTP intégré de Supabase — rejeté : débit trop bas pour la production.

## Consequences
Il faut un domaine d'envoi vérifié chez Resend (enregistrements DNS) avant la mise en production des invitations. Le volume reste dans l'offre gratuite (quelques emails par semaine).
