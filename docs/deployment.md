# Deployment — crm-affiliation

> Defined once by /ztp-architect. Read by /ztp-ship after every merge. The commands quoted
> here are the ones in the "Project commands" block of AGENTS.local.md.

## Environments

| Environment | URL / access point / registry | Deployed from | Configuration and secrets |
|---|---|---|---|
| production | `https://affi.organisationvirtuelle.com` (VPS Hostinger, Caddy → `127.0.0.1:3000`) + projet Supabase Cloud (à créer) | `main` | Variables serveur dans `/opt/crm-affiliation/.env.production` sur le VPS. `NEXT_PUBLIC_*` et accès en secrets GitHub : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_PROJECT_REF` ; variable GitHub `PROD_URL`. SMTP Infomaniak (expéditeur `laurent@organisationvirtuelle.com`) saisi dans le tableau de bord Supabase. |
| local | `http://127.0.0.1:3000` + Supabase local (`pnpm db:start`) | poste de travail | `.env.local` (gitignoré), modèle `.env.example` |

Pas d'environnement de staging : un seul utilisateur métier, échéance courte.

## Deployment trigger
Automatique au merge sur `main` : `.github/workflows/deploy.yml`
1. lint, vérification de types, tests unitaires ;
2. construction de l'image, publiée sur `ghcr.io/laurent-fde/crm-affiliation:<sha>` et `:latest` ;
3. `supabase db push` : les migrations passent **avant** la nouvelle version de l'app ;
4. en SSH sur le VPS : le tag précédent est gardé dans `.previous_tag`, puis `IMAGE_TAG=<sha> docker compose pull app && docker compose up -d app` dans `/opt/crm-affiliation/` (fichier `deploy/compose.yml`) ;
5. smoke test.

Relance manuelle possible : onglet Actions → `deploy` → « Run workflow ».

## Smoke test
`bash scripts/smoke.sh "$PROD_URL"` : la page d'accueil répond en HTTPS et contient « crm-affiliation ». À enrichir quand la connexion existe (s01) : la page de connexion répond.

## Rollback
Sur le VPS :
```
cd /opt/crm-affiliation && IMAGE_TAG=$(cat .previous_tag) docker compose up -d app && cp .previous_tag .current_tag
```
puis `bash scripts/smoke.sh "$PROD_URL"`.

What a rollback does NOT undo:
- **Les migrations Supabase** : le schéma reste à la nouvelle version. Toute migration doit rester compatible avec la version précédente de l'app (ajouter avant de retirer). Une migration destructrice demande une migration corrective écrite à la main.
- **Les données écrites** (contacts importés, statuts changés) : elles restent.
- **Les e-mails envoyés** (invitations, mots de passe) et **les appels à Smartlead** (contacts poussés en campagne) : ils sont irréversibles, à corriger côté Smartlead si besoin.

## Open points
Chacun bloque le premier `/ztp-ship` :
1. **Sous-domaine de production** : `affi.organisationvirtuelle.com`, avec un enregistrement A `affi` → `72.62.236.150` actif chez PlanetHoster (vérifié le 2026-12-08 sur les 3 serveurs DNS et sur 1.1.1.1). Reste la variable GitHub `PROD_URL=https://affi.organisationvirtuelle.com`.
2. **Caddy sur le VPS** : vérifié le 2026-12-08. Docker 29.1.3 ; Caddy natif (service système) ; ufw autorise 22, 80 et 443 ; bloc `affi.organisationvirtuelle.com` ajouté et validé. **Certificat HTTPS pas encore obtenu** : Let's Encrypt a échoué en tls-alpn-01 (« Cannot negotiate ALPN », signe qu'une partie de ses points de contrôle tombait encore sur l'ancienne IP PlanetHoster, TTL de 4 h), et le repli ZeroSSL échoue (`caddy_legacy_user_removed` : version de Caddy trop ancienne pour l'intégration ZeroSSL). Caddy réessaie tout seul. À revérifier ; si ça échoue encore après la fin du TTL, mettre Caddy à jour depuis le dépôt officiel.
3. **VPS préparé** : fait le 2026-12-08. Utilisateur `deploy` (groupe docker), clé SSH dédiée `~/.ssh/crm_deploy` sur le Mac de Laurent, `/opt/crm-affiliation/compose.yml` et `.env.production` (3 variables, droits 600). Docker Compose 2.40.3. Reste : secrets GitHub `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, et l'accès du VPS à l'image GHCR au premier déploiement (paquet rendu public, ou `docker login ghcr.io` pour `deploy`).
4. **Projet Supabase Cloud** : créé le 2026-12-08, ref `icrirtayofhsqcbirxsk`, URL `https://icrirtayofhsqcbirxsk.supabase.co`, formule gratuite (Pro avant la vraie mise en prod). Vérifié par le MCP Supabase le 2026-12-08 : URL confirmée, clé publique `sb_publishable_…` active, aucune table, advisor sécurité sans alerte. Reste : désactiver l'inscription publique (encore active), régler la Site URL, puis renseigner les secrets GitHub (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_PROJECT_REF`, `SUPABASE_DB_PASSWORD`, `SUPABASE_ACCESS_TOKEN`) et `SUPABASE_SECRET_KEY` dans `.env.production` sur le VPS.
5. **Messagerie** : SMTP Infomaniak, expéditeur `laurent@organisationvirtuelle.com` (ADR 008). Aucun DNS à modifier. Custom SMTP activé dans Supabase, mais **l'authentification échoue** (2026-12-08) : `535 5.7.0 Invalid login or password` dans les logs Auth, et refus identique depuis le Mac (`curl smtps://mail.infomaniak.com:465`, code 67) avec le mot de passe de la boîte et avec un mot de passe d'application. Le serveur répond, donc l'hôte et le port sont bons. À vérifier côté Infomaniak : que `laurent@` est une vraie boîte et pas un alias, quel identifiant SMTP utiliser avec la double authentification (support Infomaniak). Bloque le ship de s03 et s04 seulement.
