# Choix techniques · crm-affiliation

## Architecture
- **Choix** : un seul projet Next.js + TypeScript, en 3 couches (vue → services → repositories), avec Supabase Cloud (Postgres, Auth, RLS, Realtime), déployé en Docker sur le VPS Hostinger.
- **Raison** : le cloisonnement entre domaines vit dans la base (RLS), donc aucune story ne peut l'oublier. Auth fournit l'invitation et le mot de passe oublié. Un seul code à relire et à déployer, sur une stack que les agents maîtrisent.
- **Option écartée** : Supabase auto-hébergé sur le VPS. Gratuit, mais sauvegardes, mises à jour et sécurité de la base seraient à notre charge, ce qui est trop risqué avant le 25/12.

Détail : ADR 001 à 004 dans `docs/decisions/`.

## Service d'envoi d'e-mails
- **Choix** : le SMTP d'Infomaniak, qui héberge déjà la messagerie du domaine, avec l'expéditeur `laurent@organisationvirtuelle.com`, branché sur Supabase Auth.
- **Raison** : le DNS du domaine (SPF `-all`, DMARC `reject`) n'autorise qu'Infomaniak à envoyer. Aucun DNS à toucher, aucun service en plus.
- **Option écartée** : la messagerie Hostinger, dont les e-mails auraient été rejetés par DMARC.

Détail : ADR 008 (remplace les ADR 005 et 007).
