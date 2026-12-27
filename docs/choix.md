# Choix techniques · crm-affiliation

## Architecture
- **Choix** : un seul projet Next.js + TypeScript, en 3 couches (vue → services → repositories), avec Supabase Cloud (Postgres, Auth, RLS, Realtime), déployé en Docker sur le VPS Hostinger.
- **Raison** : le cloisonnement entre domaines vit dans la base (RLS), donc aucune story ne peut l'oublier. Auth fournit l'invitation et le mot de passe oublié. Un seul code à relire et à déployer, sur une stack que les agents maîtrisent.
- **Option écartée** : Supabase auto-hébergé sur le VPS. Gratuit, mais mises à jour, sécurité et exploitation de la base, de l'Auth et du temps réel seraient à notre charge, ce qui est trop risqué avant le 25/12. (Les sauvegardes ne départagent pas : la formule gratuite de Supabase Cloud n'en a pas non plus, voir « Base de données ».)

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
- **Choix** : Postgres, géré par Supabase Cloud (aucun Supabase local : le poste utilise le même projet que la production, ADR 014).
- **Raison** : des données reliées entre elles (domaines, contacts, listes, tags, campagnes), et le RLS exigé par le choix d'autorisation (ADR 010).
- **Option écartée** : SQLite / Turso, sans RLS ni temps réel.
- **Sauvegardes** : aucune. Le plan gratuit de Supabase n'en fournit pas, et ce risque est accepté (décision de Laurent, 2026-12-10). Une donnée perdue ou abîmée en production ne se récupère pas. À revoir si des données réelles et importantes y entrent (plan Pro, ou export quotidien depuis le VPS).

## ORM
- **Choix** : Drizzle pour le schéma et la génération des migrations ; le client Supabase (`@supabase/ssr`) pour toutes les requêtes, typé par les types générés depuis la base (par la CI, artefact `database-types`).
- **Raison** : le schéma se lit en TypeScript (`src/server/db/schema.ts`), RLS et politiques compris (seule la condition de chaque politique reste une courte expression SQL), et les migrations sont générées par l'outil au lieu d'être écrites à la main. Les requêtes passent par le client Supabase, avec l'identité de l'utilisateur : le RLS s'applique toujours.
- **Options écartées** : Drizzle pour les requêtes aussi, dont la connexion directe contourne le RLS ; aucun ORM, qui obligeait l'agent à écrire chaque migration en SQL. Essai de compatibilité Drizzle + Supabase validé sur un projet jetable le 2026-12-08.

Détail : ADR 011 (remplace l'ADR 003).

## Migrations
- **Outils** : drizzle-kit génère, le CLI Supabase applique. Les migrations sont des fichiers SQL versionnés dans `supabase/migrations/`.
- **Créer** : modifier `src/server/db/schema.ts`, puis `pnpm db:migration <nom>` génère le fichier SQL. Pour ce que le schéma n'exprime pas (fonction, trigger, temps réel) : `pnpm db:migration:sql <nom>` crée un fichier vide à remplir.
- **Essayer** : la CI (`ci.yml`) rejoue toutes les migrations et `supabase/seed.sql` sur un Supabase temporaire, à chaque PR. Rien ne s'applique depuis le poste.
- **Contrôler** : `pnpm db:check` (aucune migration existante modifiée, aucune destructrice sans approbation, schéma et suivi Drizzle cohérents) et `pnpm db:types:check` (types à jour). Ce dernier a besoin d'une base : il ne tourne que dans la CI, sur le Supabase temporaire. En cas d'écart, les bons types sont dans l'artefact `database-types` du run, à commiter.
- **Appliquer en prod** : uniquement par la CI, dans `deploy.yml` : les vérifications de `ci.yml` (garde-fou des migrations compris), puis `supabase db push --remote`, avant le déploiement de l'app. Personne ne touche la base de prod à la main ; `drizzle-kit push` et `drizzle-kit migrate` sont interdits.
- **Règle** : une migration appliquée ne se modifie jamais ; une correction est une nouvelle migration.
- **Relecture sans SQL** : chaque migration est résumée en français dans la PR (tables, règles, qui a le droit de quoi). Laurent valide le sens ; les tests d'intégration vérifient que le SQL fait ce que dit le résumé.
