import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Garde-fous AG-08 : la vue (src/app) ne touche ni la persistance ni les clients Supabase.
// Elle passe par src/server/services (AGENTS.local.md, « Stack et structure »).
// Motifs en expression régulière : la négation façon .gitignore ne peut pas ré-autoriser
// un fichier (admin) dont le dossier parent (@/lib/supabase) est déjà interdit.
const layerViolations = "^@/(server/(repositories|db)|lib/supabase)(/.*)?$";
// Exception des webhooks entrants : seul le client admin (clé secrète) est permis.
const layerViolationsExceptAdmin = "^@/(server/(repositories|db)|lib/supabase)(/(?!admin$).*)?$";
const layerMessage =
  "La vue n'importe ni repository, ni client Supabase, ni schéma : passe par un service (src/server/services).";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/app/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [{ regex: layerViolations, message: layerMessage }] }],
    },
  },
  {
    files: ["src/app/api/webhooks/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ regex: layerViolationsExceptAdmin, message: layerMessage }] },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
