# ADR 008 — E-mails transactionnels : SMTP Infomaniak, expéditeur laurent@organisationvirtuelle.com

- Status: superseded by ADR 009
- Date: 2026-12-08
- Scope: framing
- Supersedes: ADR 007

## Context
L'ADR 007 prévoyait la messagerie Hostinger. La zone DNS de `organisationvirtuelle.com` montre que sa messagerie est chez Infomaniak : MX `mta-gw.infomaniak.ch`, SPF `include:spf.infomaniak.ch -all`, DMARC `p=reject`. Un e-mail envoyé au nom du domaine par un autre serveur serait rejeté par les destinataires, et une boîte chez Hostinger obligerait à déplacer les MX.

## Decision
Supabase Auth envoie les invitations et les réinitialisations par le SMTP d'Infomaniak, avec l'expéditeur `laurent@organisationvirtuelle.com`, boîte existante de Laurent. Les identifiants sont saisis dans le tableau de bord Supabase (Authentication → SMTP), jamais dans le dépôt ; un mot de passe d'application Infomaniak est préféré au mot de passe principal de la boîte, s'il est disponible. En local, Mailpit capte les e-mails.

## Considered options
- Messagerie Hostinger sur le domaine principal (ADR 007) — rejeté : SPF et DMARC refusent tout autre serveur qu'Infomaniak ; déplacer les MX casserait la messagerie existante.
- Messagerie Hostinger sur le sous-domaine `affi` — rejeté : MX, SPF et DKIM à créer pour rien, alors qu'Infomaniak est déjà configuré.
- Adresse dédiée (`crm-affi@`) chez Infomaniak — écartée par Laurent au profit de son adresse existante.

## Consequences
Aucun DNS à modifier : SPF, DKIM et DMARC sont déjà alignés sur Infomaniak. Les réponses aux invitations arrivent dans la boîte de Laurent. Les identifiants SMTP stockés chez Supabase donnent accès à l'envoi depuis cette boîte : un mot de passe d'application limite ce risque et se révoque sans changer le mot de passe principal.
