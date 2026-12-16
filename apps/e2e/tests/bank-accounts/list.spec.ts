import { expect, test } from "../../src/fixtures";
import { createBankAccount } from "../../src/seed";

test("lists seeded bank accounts with type, IBAN and default marker", async ({
  page,
}) => {
  await createBankAccount({
    name: "Rainy Day",
    iban: "PT50000201231234567890154",
    bank: "CA",
    type: "SAVINGS",
    isDefault: false,
  });

  await page.goto("/bank-accounts");

  const main = page.getByRole("row", { name: /Main Account/ });
  await expect(main).toBeVisible();
  await expect(main).toContainText("checking");
  await expect(main.locator('[data-slot="avatar-badge"]')).toBeVisible();

  const rainyDay = page.getByRole("row", { name: /Rainy Day/ });
  await expect(rainyDay).toContainText("PT50000201231234567890154");
  await expect(rainyDay).toContainText("savings");
  await expect(rainyDay.locator('[data-slot="avatar-badge"]')).toHaveCount(0);
});

test("filters bank accounts with the search box", async ({ page }) => {
  await createBankAccount({
    name: "Rainy Day",
    iban: "PT50000201231234567890154",
    type: "SAVINGS",
    isDefault: false,
  });

  await page.goto("/bank-accounts");
  await expect(page.getByRole("row", { name: /Main Account/ })).toBeVisible();

  await page.getByPlaceholder("Search bank accounts...").fill("Rainy");

  await expect(page.getByRole("row", { name: /Rainy Day/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Main Account/ })).toHaveCount(0);
});

test("shows the empty state when there are no bank accounts", async ({
  page,
}) => {
  await page.goto("/bank-accounts");
  await page.getByRole("button", { name: "Delete Main Account" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Delete" })
    .click();

  await expect(page.getByText("No bank accounts added yet")).toBeVisible();
});
