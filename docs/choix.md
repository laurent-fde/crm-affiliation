# Choix techniques · crm-affiliation

## Architecture
- **Choix** : un seul projet Next.js + TypeScript, en 3 couches (vue → services → repositories), avec Supabase Cloud (Postgres, Auth, RLS, Realtime), déployé en Docker sur le VPS Hostinger.
- **Raison** : le cloisonnement entre domaines vit dans la base (RLS), donc aucune story ne peut l'oublier. Auth fournit l'invitation et le mot de passe oublié. Un seul code à relire et à déployer, sur une stack que les agents maîtrisent.
- **Option écartée** : Supabase auto-hébergé sur le VPS. Gratuit, mais sauvegardes, mises à jour et sécurité de la base seraient à notre charge, ce qui est trop risqué avant le 25/12.

Détail : ADR 001 à 004 dans `docs/decisions/`.

## Service d'envoi d'e-mails
- **Choix** : Resend, branché en SMTP sur Supabase Auth, avec le domaine d'envoi `affi.organisationvirtuelle.com` (expéditeur `noreply@affi.organisationvirtuelle.com`).
- **Raison** : configuration simple, offre gratuite suffisante, et un sous-domaine dédié qui ne touche pas à la messagerie Infomaniak du domaine principal.
- **Options écartées** : le SMTP Infomaniak, dont l'authentification a été refusée ; la messagerie Hostinger, dont les e-mails auraient été rejetés par le DMARC du domaine.

Détail : ADR 009 (remplace les ADR 005, 007 et 008).

## Authentification
- **Choix** : Supabase Auth, avec email et mot de passe, invitation par lien et réinitialisation du mot de passe. Session en cookies via `@supabase/ssr`. Pas d'inscription publique (désactivée dans le projet Supabase).
- **Raison** : l'invitation et le mot de passe oublié (s03, s04) sont fournis tels quels, et l'identité de l'utilisateur est celle que lisent les politiques RLS.
- **Option écartée** : Better Auth, qui demanderait de coder l'invitation et de relier soi-même l'identité aux règles de la base.

## Autorisation
- **Choix** : les deux.
  - **Base (RLS)** : chaque table qui porte `domain_id` filtre par domaine. C'est le filet : une requête oubliée reste cloisonnée, et le temps réel du dashboard (s24) est protégé.
  - **Code** : une matrice rôle → actions, écrite une seule fois dans `src/server/policies/` et appelée par chaque service avant d'agir. Testée une seule fois, en test unitaire.
- **Raison** : le RLS est obligatoire, puisque le navigateur écoute la base en temps réel. Les règles métier par rôle (« import réservé aux admins ») se lisent et se testent mieux en code.
- **Option écartée** : CASL, une dépendance de plus pour 3 rôles sans droits par champ.
- **Règle** : un droit se vérifie toujours sur l'objet précis (ce contact, ce domaine), jamais sur un type seul (« un contact »).
- **Clé secrète** : la clé `service_role` contourne le RLS. Elle reste côté serveur, uniquement dans les webhooks et les tâches de fond.

Détail : ADR 010.

### Locataire
Un seul business sur l'instance. Chaque domaine est un espace isolé. Un utilisateur appartient à un seul domaine ; seul l'admin central voit tous les domaines.

### Droits par rôle
- **Admin central** : tout, sur tous les domaines. Il crée et renomme les domaines, invite et désactive n'importe qui, configure Smartlead, consulte le journal des webhooks, les sources génériques et les campagnes non rattachées.
- **Admin de domaine** : son domaine seulement. Il invite et désactive les users de son domaine (pas d'autre admin), importe des CSV, gère les tags, envoie des contacts valides vers les campagnes `[CODE]` de son domaine, et voit les contacts et le dashboard de son domaine.
- **User de domaine** : son domaine seulement. Il consulte et filtre les contacts, gère les tags et voit le dashboard de son domaine. Il ne peut ni inviter, ni désactiver, ni importer, ni envoyer vers Smartlead.
