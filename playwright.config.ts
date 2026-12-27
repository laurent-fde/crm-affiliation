import { defineConfig, devices } from "@playwright/test";

// `pnpm dev` parle à la base de production sur le poste (ADR 014) : l'E2E ne tourne qu'en CI.
if (!process.env.CI) {
  throw new Error(
    "E2E refusé hors de la CI : sur le poste, l'application parle à la base de production. " +
      "Pousse la branche et ouvre une PR : le job « integration » de ci.yml lance l'E2E.",
  );
}

const port = Number(process.env.PORT ?? 3000);
const baseURL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: { baseURL, trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `pnpm dev --port ${port}`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
