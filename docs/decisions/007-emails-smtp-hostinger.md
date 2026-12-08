# ADR 007 — E-mails transactionnels : SMTP de la messagerie Hostinger

- Status: superseded by ADR 008
- Date: 2026-12-08
- Scope: framing
- Supersedes: ADR 005

## Context
Les invitations (s03, s05) et les réinitialisations de mot de passe (s04) partent de Supabase Auth, qui a besoin d'un SMTP personnalisé en production (ADR 005). Laurent dispose d'une messagerie Hostinger et préfère l'utiliser plutôt que d'ouvrir un compte chez un service de plus.

## Decision
Expéditeur `contact@affi.organisationvirtuelle.com`, boîte de la messagerie Hostinger, configurée comme SMTP personnalisé de Supabase Auth (identifiants saisis dans le tableau de bord Supabase, jamais dans le dépôt). En local, les e-mails restent captés par Mailpit.

## Considered options
- Resend (ADR 005) — rejeté : un compte et un domaine d'envoi de plus à gérer, alors qu'une messagerie existe déjà.
- Brevo — rejeté pour la même raison.

## Consequences
Aucun service supplémentaire à payer ni à surveiller. Le domaine `affi.organisationvirtuelle.com` est géré chez PlanetHoster : les enregistrements de messagerie (MX, SPF, DKIM) donnés par Hostinger doivent y être ajoutés, sinon les invitations risquent de finir en spam. Les limites d'envoi de la messagerie Hostinger sont à vérifier dans son offre, mais le volume prévu reste de quelques e-mails par semaine.
