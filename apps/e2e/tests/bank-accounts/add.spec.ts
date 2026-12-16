import { openAddBankAccountDialog } from "../../src/bankAccountsDialogs";
import { expect, test } from "../../src/fixtures";
import { countBankAccounts, getBankAccount } from "../../src/seed";

test("adds a bank account", async ({ page }) => {
  await page.goto("/bank-accounts");
  const dialog = await openAddBankAccountDialog(page);
  await expect(dialog).toBeVisible();

  await dialog.getByLabel("Name").fill("Holiday Fund");
  await dialog.getByLabel("Bank", { exact: true }).click();
  await page.getByRole("option", { name: "CA" }).click();
  await dialog.getByLabel("Type").click();
  await page.getByRole("option", { name: "Savings" }).click();
  await dialog.getByLabel("IBAN").fill("PT50000201231234567890154");
  await dialog.getByRole("button", { name: "Add Bank Account" }).click();

  await expect(dialog).toBeHidden();
  const row = page.getByRole("row", { name: /Holiday Fund/ });
  await expect(row).toBeVisible();
  await expect(row).toContainText("PT50000201231234567890154");
  await expect(row).toContainText("savings");

  const saved = await getBankAccount("Holiday Fund");
  expect(saved?.bank).toBe("CA");
  expect(saved?.type).toBe("SAVINGS");
  expect(saved?.isDefault).toBe(false);
});

test("normalizes the IBAN by removing spaces and uppercasing", async ({
  page,
}) => {
  await page.goto("/bank-accounts");
  const dialog = await openAddBankAccountDialog(page);

  await dialog.getByLabel("Name").fill("Spaced IBAN");
  await dialog.getByLabel("Bank", { exact: true }).click();
  await page.getByRole("option", { name: "CGD" }).click();
  await dialog.getByLabel("Type").click();
  await page.getByRole("option", { name: "Checking" }).click();
  await dialog.getByLabel("IBAN").fill("pt50 0002 0123 1234 5678 9015 4");
  await dialog.getByRole("button", { name: "Add Bank Account" }).click();

  await expect(dialog).toBeHidden();
  const saved = await getBankAccount("Spaced IBAN");
  expect(saved?.iban).toBe("PT50000201231234567890154");
});

test("making a new account the default demotes the previous default", async ({
  page,
}) => {
  await page.goto("/bank-accounts");
  const dialog = await openAddBankAccountDialog(page);

  await dialog.getByLabel("Name").fill("New Default");
  await dialog.getByLabel("Bank", { exact: true }).click();
  await page.getByRole("option", { name: "CGD" }).click();
  await dialog.getByLabel("Type").click();
  await page.getByRole("option", { name: "Checking" }).click();
  await dialog.getByLabel("IBAN").fill("PT50000201231234567890154");
  await dialog.getByRole("switch", { name: "Default account" }).click();
  await dialog.getByRole("button", { name: "Add Bank Account" }).click();

  await expect(dialog).toBeHidden();
  await expect(
    page
      .getByRole("row", { name: /New Default/ })
      .locator('[data-slot="avatar-badge"]'),
  ).toBeVisible();
  await expect(
    page
      .getByRole("row", { name: /Main Account/ })
      .locator('[data-slot="avatar-badge"]'),
  ).toHaveCount(0);

  expect((await getBankAccount("New Default"))?.isDefault).toBe(true);
  expect((await getBankAccount("Main Account"))?.isDefault).toBe(false);
});

test("does not create a bank account with an invalid IBAN", async ({
  page,
}) => {
  await page.goto("/bank-accounts");
  const dialog = await openAddBankAccountDialog(page);

  await dialog.getByLabel("Name").fill("Bad IBAN");
  await dialog.getByLabel("Bank", { exact: true }).click();
  await page.getByRole("option", { name: "CGD" }).click();
  await dialog.getByLabel("Type").click();
  await page.getByRole("option", { name: "Checking" }).click();
  await dialog.getByLabel("IBAN").fill("not-an-iban");
  await dialog.getByRole("button", { name: "Add Bank Account" }).click();

  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Invalid IBAN")).toBeVisible();
  expect(await countBankAccounts("Bad IBAN")).toBe(0);
});

test("does not create a bank account when required fields are missing", async ({
  page,
}) => {
  await page.goto("/bank-accounts");
  const dialog = await openAddBankAccountDialog(page);

  await dialog.getByLabel("Name").fill("Incomplete");
  await dialog.getByRole("button", { name: "Add Bank Account" }).click();

  // Bank, type and IBAN are required, so the dialog stays open with the form invalid.
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("alert").first()).toBeVisible();
  expect(await countBankAccounts("Incomplete")).toBe(0);
});
