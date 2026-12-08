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

## Base de données
- **Choix** : Postgres, géré par Supabase Cloud (Supabase local en développement).
- **Raison** : des données reliées entre elles (domaines, contacts, listes, tags, campagnes), le RLS exigé par le choix d'autorisation (ADR 010), et les sauvegardes gérées par Supabase.
- **Option écartée** : SQLite / Turso, sans RLS ni temps réel.

## ORM
- **Choix** : pas d'ORM. Le client Supabase (`@supabase/ssr`), typé par les types générés depuis le schéma (`pnpm db:types` → `src/lib/supabase/database.types.ts`).
- **Raison** : chaque requête passe avec l'identité de l'utilisateur, donc le RLS s'applique toujours. Les types générés font bloquer par `tsc` une colonne inventée.
- **Option écartée** : Drizzle ou Prisma en connexion directe, qui contourne le RLS et obligerait à refaire le cloisonnement dans le code. Les politiques RLS s'écriraient de toute façon en SQL.

## Migrations
- **Outil** : le CLI Supabase. Les migrations sont des fichiers SQL versionnés dans `supabase/migrations/`, écrits par l'agent.
- **Créer** : `pnpm db:migration <nom>` crée le fichier horodaté, puis on écrit le SQL dedans.
- **Appliquer en local** : `pnpm db:reset`, qui rejoue toutes les migrations et `supabase/seed.sql` sur le Supabase local, puis `pnpm db:types`.
- **Contrôler** : `pnpm db:check` (aucune migration existante modifiée, aucune migration destructrice sans approbation) et `pnpm db:types:check` (types à jour avec le schéma).
- **Appliquer en prod** : uniquement par la CI, dans `deploy.yml` : garde-fou des migrations, puis `supabase db push`, avant le déploiement de l'app. Personne ne touche la base de prod à la main.
- **Règle** : une migration appliquée ne se modifie jamais ; une correction est une nouvelle migration.
- **Relecture sans SQL** : chaque migration est résumée en français dans la PR (tables, règles, qui a le droit de quoi). Laurent valide le sens ; les tests d'intégration vérifient que le SQL fait ce que dit le résumé.
