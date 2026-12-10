# Deployment — crm-affiliation

> Defined once by /ztp-architect. Read by /ztp-ship after every merge. The commands quoted
> here are the ones in the "Project commands" block of AGENTS.local.md.

## Environments

| Environment | URL / access point / registry | Deployed from | Configuration and secrets |
|---|---|---|---|
| production | `https://affi.organisationvirtuelle.com` (VPS Hostinger, Caddy → `127.0.0.1:3000`) + projet Supabase Cloud `icrirtayofhsqcbirxsk` | `main` | Variables serveur dans `/opt/crm-affiliation/.env.production` sur le VPS. `NEXT_PUBLIC_*` et accès en secrets GitHub : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_PROJECT_REF` ; variable GitHub `PROD_URL`. SMTP Resend (clé d'API comme mot de passe) saisi dans le tableau de bord Supabase. |
| local | `http://127.0.0.1:3000` + Supabase local (`pnpm db:start`) | poste de travail | `.env.local` (gitignoré), modèle `.env.example` |

Pas d'environnement de staging : un seul utilisateur métier, échéance courte.

## Deployment trigger
Automatique au merge sur `main` : `.github/workflows/deploy.yml`
1. lint, vérification de types, tests unitaires, puis garde-fou des migrations (`scripts/check-migrations.sh` : aucune migration existante modifiée, aucune destructrice sans approbation) ;
2. construction de l'image, publiée sur `ghcr.io/laurent-fde/crm-affiliation:<sha>` et `:latest` ;
3. `supabase db push --remote` : les migrations passent **avant** la nouvelle version de l'app ;
4. en SSH sur le VPS : le tag précédent est gardé dans `.previous_tag`, puis `IMAGE_TAG=<sha> docker compose pull app && docker compose up -d app` dans `/opt/crm-affiliation/` (fichier `deploy/compose.yml`) ;
5. smoke test.

Relance manuelle possible : onglet Actions → `deploy` → « Run workflow ».

## Smoke test
`bash scripts/smoke.sh "$PROD_URL"` : la page d'accueil répond en HTTPS et contient « crm-affiliation », avec jusqu'à 12 essais espacés de 5 s (l'app met quelques secondes à démarrer). À enrichir quand la connexion existe (s01) : la page de connexion répond.

## Rollback
Sur le VPS :
```
cd /opt/crm-affiliation && IMAGE_TAG=$(cat .previous_tag) docker compose up -d app && cp .previous_tag .current_tag
```
puis `bash scripts/smoke.sh "$PROD_URL"`.

What a rollback does NOT undo:
- **Les migrations Supabase** : le schéma reste à la nouvelle version. Toute migration doit rester compatible avec la version précédente de l'app (ajouter avant de retirer). Une migration destructrice se corrige par une nouvelle migration, générée avec `pnpm db:migration <nom>` (jamais en modifiant l'ancienne).
- **Les données écrites** (contacts importés, statuts changés) : elles restent. Aucune sauvegarde n'existe (formule gratuite, risque accepté) : une donnée effacée ou abîmée en production ne se récupère pas.
- **Les e-mails envoyés** (invitations, mots de passe) et **les appels à Smartlead** (contacts poussés en campagne) : ils sont irréversibles, à corriger côté Smartlead si besoin.

## Open points
Points 1 à 4 faits et vérifiés : premier déploiement complet vert le 2026-12-10 (run GitHub Actions 48516718364 : contrôles, image GHCR, migrations, VPS, smoke test).
1. **Sous-domaine** : enregistrement A `affi` → `72.62.236.150` chez PlanetHoster ; variable GitHub `PROD_URL` posée.
2. **Caddy** : bloc `affi.organisationvirtuelle.com`, certificat Let's Encrypt obtenu le 2026-12-08 (expire le 2027-03-08, renouvelé par Caddy). Caddy 2.6.2 est ancien et son repli ZeroSSL ne marche plus : le mettre à jour avant mars 2027.
3. **VPS** : utilisateur `deploy` (groupe docker), `/opt/crm-affiliation/compose.yml` et `.env.production` (droits 600), 8 secrets GitHub posés ; l'image GHCR se télécharge.
4. **Supabase Cloud** : projet `icrirtayofhsqcbirxsk`, formule gratuite (sans sauvegarde, risque accepté : voir `docs/choix.md`), inscription publique désactivée.
5. **Messagerie Resend** (ADR 009) — reste ouvert : domaine `affi.organisationvirtuelle.com` partiellement vérifié (DKIM et CNAME validés ; MX et TXT de `send.affi` publiés, en attente chez Resend), clé d'envoi seule saisie dans le SMTP Supabase. Reste : vérification complète, puis une invitation de test reçue. Bloque le ship de s03 et s04 seulement.
