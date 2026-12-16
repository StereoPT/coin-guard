import { openEditBankAccountDialog } from "../../src/bankAccountsDialogs";
import { expect, test } from "../../src/fixtures";
import {
  countBankAccounts,
  createBankAccount,
  getBankAccount,
} from "../../src/seed";

test("edits a bank account", async ({ page }) => {
  await createBankAccount({
    name: "Old name",
    bank: "CGD",
    type: "CHECKING",
    isDefault: false,
  });

  await page.goto("/bank-accounts");
  const dialog = await openEditBankAccountDialog(page, "Old name");
  await expect(dialog.getByLabel("Name")).toHaveValue("Old name");

  await dialog.getByLabel("Name").fill("New name");
  await dialog.getByLabel("Bank", { exact: true }).click();
  await page.getByRole("option", { name: "CA" }).click();
  await dialog.getByLabel("Type").click();
  await page.getByRole("option", { name: "Savings" }).click();
  await dialog.getByRole("button", { name: "Edit Bank Account" }).click();

  await expect(dialog).toBeHidden();
  const row = page.getByRole("row", { name: /New name/ });
  await expect(row).toContainText("savings");
  await expect(page.getByText("Old name")).toHaveCount(0);
  expect(await countBankAccounts("Old name")).toBe(0);

  const saved = await getBankAccount("New name");
  expect(saved?.bank).toBe("CA");
  expect(saved?.type).toBe("SAVINGS");
});

test("making an account the default demotes the previous default", async ({
  page,
}) => {
  await createBankAccount({ name: "Second Account", isDefault: false });

  await page.goto("/bank-accounts");
  const dialog = await openEditBankAccountDialog(page, "Second Account");
  await dialog.getByRole("switch", { name: "Default account" }).click();
  await dialog.getByRole("button", { name: "Edit Bank Account" }).click();

  await expect(dialog).toBeHidden();
  await expect(
    page
      .getByRole("row", { name: /Second Account/ })
      .locator('[data-slot="avatar-badge"]'),
  ).toBeVisible();
  await expect(
    page
      .getByRole("row", { name: /Main Account/ })
      .locator('[data-slot="avatar-badge"]'),
  ).toHaveCount(0);

  expect((await getBankAccount("Second Account"))?.isDefault).toBe(true);
  expect((await getBankAccount("Main Account"))?.isDefault).toBe(false);
});

test("unsetting the default promotes the oldest other account", async ({
  page,
}) => {
  await createBankAccount({ name: "Second Account", isDefault: false });

  await page.goto("/bank-accounts");
  const dialog = await openEditBankAccountDialog(page, "Main Account");
  await dialog.getByRole("switch", { name: "Default account" }).click();
  await dialog.getByRole("button", { name: "Edit Bank Account" }).click();

  await expect(dialog).toBeHidden();
  await expect(
    page
      .getByRole("row", { name: /Second Account/ })
      .locator('[data-slot="avatar-badge"]'),
  ).toBeVisible();

  expect((await getBankAccount("Main Account"))?.isDefault).toBe(false);
  expect((await getBankAccount("Second Account"))?.isDefault).toBe(true);
});

test("the only account stays the default when unsetting it", async ({
  page,
}) => {
  await page.goto("/bank-accounts");
  const dialog = await openEditBankAccountDialog(page, "Main Account");
  await dialog.getByRole("switch", { name: "Default account" }).click();
  await dialog.getByRole("button", { name: "Edit Bank Account" }).click();

  await expect(dialog).toBeHidden();
  expect((await getBankAccount("Main Account"))?.isDefault).toBe(true);
});

test("keeps the bank account unchanged when the edit is cancelled", async ({
  page,
}) => {
  await page.goto("/bank-accounts");
  const dialog = await openEditBankAccountDialog(page, "Main Account");
  await dialog.getByLabel("Name").fill("Changed");
  await dialog.getByRole("button", { name: "Cancel" }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByRole("row", { name: /Main Account/ })).toBeVisible();
  expect(await countBankAccounts("Changed")).toBe(0);
});
