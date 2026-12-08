import { expect, test } from "@playwright/test";

test("la page d'accueil répond et affiche le nom du produit", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("crm-affiliation");
});
