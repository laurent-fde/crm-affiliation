import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const alias = {
  "@": fileURLToPath(new URL("./src", import.meta.url)),
  // "server-only" lève une erreur hors de Next : neutralisé pour les tests.
  "server-only": fileURLToPath(new URL("./src/test/server-only.ts", import.meta.url)),
};

export default defineConfig({
  resolve: { alias },
  test: {
    projects: [
      {
        resolve: { alias },
        test: {
          name: "unit",
          include: ["src/**/*.test.ts", "src/**/*.test.tsx", "tests/**/*.test.ts"],
          exclude: ["src/**/*.int.test.ts"],
          environment: "node",
        },
      },
      {
        resolve: { alias },
        test: {
          name: "integration",
          include: ["src/**/*.int.test.ts"],
          // Refuse de démarrer si la base visée n'est pas locale (ADR 014).
          globalSetup: ["./src/test/integration-local-only.ts"],
          environment: "node",
          fileParallelism: false,
        },
      },
    ],
  },
});
