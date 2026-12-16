import { expect, test } from "../../src/fixtures";
import {
  countBankAccounts,
  createBankAccount,
  createTransaction,
  getBankAccount,
} from "../../src/seed";

test("deletes a bank account", async ({ page }) => {
  await createBankAccount({ name: "Delete me", isDefault: false });

  await page.goto("/bank-accounts");
  await page.getByRole("button", { name: "Delete Delete me" }).click();

  const alert = page.getByRole("alertdialog");
  await expect(alert).toContainText("Delete me");
  await alert.getByRole("button", { name: "Delete" }).click();

  await expect(alert).toBeHidden();
  await expect(page.getByRole("row", { name: /Delete me/ })).toHaveCount(0);
  await expect(page.getByRole("row", { name: /Main Account/ })).toBeVisible();
  expect(await countBankAccounts("Delete me")).toBe(0);
  expect(await countBankAccounts("Main Account")).toBe(1);
});

test("deleting the default account promotes the oldest remaining one", async ({
  page,
}) => {
  await createBankAccount({ name: "Second Account", isDefault: false });
  await createBankAccount({ name: "Third Account", isDefault: false });

  await page.goto("/bank-accounts");
  await page.getByRole("button", { name: "Delete Main Account" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Delete" })
    .click();

  await expect(page.getByRole("row", { name: /Main Account/ })).toHaveCount(0);
  await expect(
    page
      .getByRole("row", { name: /Second Account/ })
      .locator('[data-slot="avatar-badge"]'),
  ).toBeVisible();

  expect((await getBankAccount("Second Account"))?.isDefault).toBe(true);
  expect((await getBankAccount("Third Account"))?.isDefault).toBe(false);
});

test("cannot delete an account that has transactions", async ({
  page,
  seed,
}) => {
  await createTransaction({
    accountId: seed.accountId,
    description: "Keeps the account alive",
  });
  await createBankAccount({ name: "Second Account", isDefault: false });

  await page.goto("/bank-accounts");
  await page.getByRole("button", { name: "Delete Main Account" }).click();
  const alert = page.getByRole("alertdialog");
  await alert.getByRole("button", { name: "Delete" }).click();

  await expect(page.getByText("Failed to delete bank account")).toBeVisible();
  // The confirmation stays open after a failure; close it to inspect the table.
  await expect(alert).toBeVisible();
  await alert.getByRole("button", { name: "Cancel" }).click();
  await expect(alert).toBeHidden();
  await expect(page.getByRole("row", { name: /Main Account/ })).toBeVisible();
  expect(await countBankAccounts("Main Account")).toBe(1);
  // The failed delete must not have moved the default flag.
  expect((await getBankAccount("Main Account"))?.isDefault).toBe(true);
  expect((await getBankAccount("Second Account"))?.isDefault).toBe(false);
});

test("keeps the bank account when the delete is cancelled", async ({
  page,
}) => {
  await page.goto("/bank-accounts");
  await page.getByRole("button", { name: "Delete Main Account" }).click();

  const alert = page.getByRole("alertdialog");
  await alert.getByRole("button", { name: "Cancel" }).click();

  await expect(alert).toBeHidden();
  await expect(page.getByRole("row", { name: /Main Account/ })).toBeVisible();
  expect(await countBankAccounts("Main Account")).toBe(1);
});
