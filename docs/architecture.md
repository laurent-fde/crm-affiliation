# Architecture — crm-affiliation

## Starting point
Nouveau projet. Stack recommandée puis validée le 2026-12-08, voir `docs/decisions/` (ADR 001 à 014) et `docs/choix.md`.

## Stack
| Brique | Choix | ADR |
|---|---|---|
| Langage, framework | TypeScript strict, Next.js 16 (App Router), React 19, Tailwind CSS 4 | 001 |
| Base, auth, temps réel | Supabase Cloud (Postgres, Auth, RLS, Realtime) ; aucun Supabase local, `pnpm dev` parle à ce projet | 002, 014 |
| Autorisation | RLS par domaine + matrice des rôles dans `src/server/policies/` | 010 |
| Schéma et migrations | Drizzle (`src/server/db/schema.ts`), migrations générées par drizzle-kit dans `supabase/migrations/`, appliquées par le CLI Supabase | 011 |
| Requêtes | `@supabase/ssr` / `@supabase/supabase-js`, typés par `supabase gen types` (RLS sur chaque requête) | 011 |
| Validation | `zod`, un schéma par domaine fonctionnel (`src/server/services/<domaine>.schema.ts`), validé dans le service | 012 |
| Logs | `pino`, une instance dans `src/lib/logger.ts`, champs sensibles masqués (`redact`) | 013 |
| Hébergement | Image Docker `standalone` sur le VPS Hostinger, derrière Caddy, déployée par GitHub Actions | 004 |
| E-mails transactionnels | Resend en SMTP de Supabase Auth, domaine d'envoi `affi.organisationvirtuelle.com` | 009 (remplace 005, 007 et 008) |
| Tests | Vitest (projets `unit` et `integration`), Playwright (Chromium) ; intégration et E2E dans la CI, sur un Supabase temporaire | 006, 014 |
| Paquets | pnpm | 001 |

Décidé par les stories concernées, pas par la fondation : la file d'attente des tâches de fond (s23 imports, s19 synchro, s25 instantanés ; piste pg-boss dans un second conteneur), le service de vérification d'emails (s09).

## Repo structure
```
src/
  app/                 vue : pages (Server Components), Server Actions, Route Handlers (api/ = webhooks)
  server/
    policies/          autorisation : matrice rôle → actions, appelée par les services (ADR 010)
    services/          métier : règles, orchestration ; n'appelle jamais Supabase directement
    repositories/      persistance : seul endroit qui appelle Supabase ; reçoit le client en paramètre
    db/schema.ts       schéma Drizzle : tables, contraintes, RLS et politiques (ADR 011)
  lib/
    supabase/          fabriques de clients : server.ts (RLS, utilisateur), admin.ts (clé secrète, contourne le RLS)
    env.ts             lecture stricte des variables d'environnement
  test/                aides de test
supabase/              config du Supabase temporaire de la CI, migrations/ (générées par drizzle-kit, + meta/ de suivi Drizzle), seed.sql (CI uniquement)
drizzle.config.ts      configuration drizzle-kit (génération seulement)
e2e/                   specs Playwright
deploy/                compose.yml et Caddyfile du VPS
scripts/               smoke.sh, check-migrations.sh
.github/workflows/     ci.yml (vérifications de chaque PR), deploy.yml (appelle ci.yml, puis déploie)
```

## Patterns & conventions
Sens des dépendances : `app` → `server/services` → `server/repositories` → `lib/supabase`, et les services appellent `server/policies` avant d'agir. Jamais l'inverse, et jamais `app` → `repositories` en sautant le service. Le cloisonnement entre domaines est porté par les politiques RLS ; les droits par rôle, par la matrice de `server/policies` (ADR 010). La version applicable est dans `AGENTS.local.md`, « Project conventions », et dans `.claude/rules/`.

## Data model
Modèle cible, créé story par story par des migrations (rien n'existe encore) :
- `domains` (id, name, code fixe et unique) — s02
- `memberships` (user_id → auth.users, unique : un utilisateur = un seul domaine ; domain_id nullable pour l'admin central, role : central_admin | domain_admin | domain_user, statut actif/désactivé) — s03, s05
- `lists` (domain_id, nom, import d'origine) — s07
- `contacts` (domain_id, email, statut de validité, statut d'usage) — unicité (domain_id, lower(email)) garantie par la base — s07, s09, s13
- `list_contacts` (list_id, contact_id) — s07
- `tags`, `contact_tags`, `list_tags` — s10, s11
- `smartlead_configs` (domain_id, clé d'API chiffrée ou gardée hors des lectures client) — s17
- `campaigns` (domain_id nullable si non rattachée, id Smartlead, stats) — s19
- `webhook_events` (source, payload, résultat : traité | ignoré | refusé) — s13, s14, s21
- `suppressions` (domain_id, email, raison) — s22
- `import_jobs` (domain_id, état, progression, erreurs) — s23
- `counter_snapshots` (domain_id, semaine, compteurs) — s25

Chaque table qui porte `domain_id` a ses politiques RLS : un membre ne lit et n'écrit que son domaine, l'admin central lit tout.

## Integration points
- **Authentification** : Supabase Auth (email + mot de passe, invitation, réinitialisation), session en cookies via `@supabase/ssr`. Pas d'inscription publique.
- **E-mails** : Resend via le SMTP de Supabase Auth . Depuis le poste, un e-mail d'authentification part donc pour de vrai ; dans la CI, Mailpit est exclu tant qu'aucun test ne lit d'e-mail.
- **Smartlead** : webhooks entrants (`src/app/api/webhooks/**`, client admin, authentification du webhook à vérifier en recherche) et API sortante, avec une clé par domaine.
- **Source générique de webhooks** : s21.
- **Vérification d'emails** : service externe choisi en s09.

## Target environment
Navigateur (application web). Production : conteneur sur le VPS Hostinger + Supabase Cloud. Environnements et déploiement : `docs/deployment.md`.

## Design / UX
Application interne, desktop d'abord. Écrans principaux : connexion, dashboard, contacts (liste filtrable, fiche), listes et imports, domaines et membres, configuration Smartlead, journal des webhooks. Direction visuelle, clair et sombre : `/ztp-design-system`.
