# ADR 009 — E-mails transactionnels : Resend, domaine d'envoi affi.organisationvirtuelle.com

- Status: accepted
- Date: 2026-12-08
- Scope: framing
- Supersedes: ADR 008

## Context
Le SMTP Infomaniak (ADR 008) refuse l'authentification (`535 Invalid login or password`), avec le mot de passe de la boîte comme avec un mot de passe d'application. Le domaine principal a un SPF `include:spf.infomaniak.ch -all` et un DMARC `p=reject` : un autre service ne peut envoyer en son nom que si ses e-mails sont signés DKIM avec ce domaine. Laurent choisit Resend.

## Decision
Resend, configuré comme SMTP personnalisé de Supabase Auth. Domaine d'envoi vérifié dans Resend : `affi.organisationvirtuelle.com`, expéditeur `noreply@affi.organisationvirtuelle.com`. Les enregistrements DNS donnés par Resend (DKIM, et MX + SPF du sous-domaine de retour) sont ajoutés dans la zone PlanetHoster. La clé d'API Resend sert de mot de passe SMTP ; elle est saisie dans le tableau de bord Supabase, jamais dans le dépôt.

## Considered options
- SMTP Infomaniak (ADR 008) — rejeté : authentification refusée, cause non résolue.
- Envoyer depuis le domaine principal via Resend — rejeté : il porte la messagerie Infomaniak de Laurent ; un sous-domaine isole la réputation d'envoi du CRM.

## Consequences
La messagerie Infomaniak du domaine principal n'est pas touchée. Les e-mails passent DMARC grâce à la signature DKIM alignée sur `affi.organisationvirtuelle.com`. Les réponses à `noreply@` ne sont pas lues ; une adresse de réponse pourra être réglée plus tard. L'offre gratuite de Resend couvre le volume prévu (quelques e-mails par semaine).
