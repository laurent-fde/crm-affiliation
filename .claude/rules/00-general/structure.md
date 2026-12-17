---
paths:
  - "src/**"
---
# Structure — couches, dépendances, nommage

- Trois couches, dépendances dans un seul sens : `src/app` (vue) → `src/server/services` (métier) → `src/server/repositories` (persistance) → `src/lib/supabase` (clients). Une page, un composant ou une Server Action n'appelle jamais un repository ni Supabase directement.
- Un fichier par domaine fonctionnel et par couche, même nom en kebab-case : `src/server/services/<domaine>.ts`, `src/server/policies/<domaine>.ts`, `src/server/repositories/<domaine>.ts`.
- Injection de dépendances : un repository reçoit le client Supabase en paramètre ; un service reçoit ses repositories et ses adapters en paramètre. Aucun import d'instance cachée dans la couche du dessous.
- Importe avec l'alias `@/` (= `src/`), jamais avec `../../`.
- Nomme le code en anglais, l'interface en français. Fichiers en kebab-case, composants en PascalCase, fonctions et variables en camelCase (une fonction commence par un verbe), Server Actions suffixées `Action`. Tables et colonnes en snake_case, tables au pluriel.
- Helpers : dans `src/lib/`, à plat, un fichier par sujet (`src/lib/format-date.ts`), sans logique métier.
- Singleton : une seule instance pour le logger et le client `admin` ; le client `server` est recréé à chaque requête (il porte la session).

Anchor: src/lib/env.ts
