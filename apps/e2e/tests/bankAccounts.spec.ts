import {
  openAddBankAccountDialog,
  openEditBankAccountDialog,
} from "../src/bankAccountsDialogs";
import { expect, test } from "../src/fixtures";
import {
  countBankAccounts,
  createBankAccount,
  createTransaction,
  getBankAccount,
} from "../src/seed";

test.describe("Bank Accounts", () => {
  test.describe("Add", () => {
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
  });

  test.describe("Edit", () => {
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
      await expect(
        page.getByRole("row", { name: /Main Account/ }),
      ).toBeVisible();
      expect(await countBankAccounts("Changed")).toBe(0);
    });
  });

  test.describe("Delete", () => {
    test("deletes a bank account", async ({ page }) => {
      await createBankAccount({ name: "Delete me", isDefault: false });

      await page.goto("/bank-accounts");
      await page.getByRole("button", { name: "Delete Delete me" }).click();

      const alert = page.getByRole("alertdialog");
      await expect(alert).toContainText("Delete me");
      await alert.getByRole("button", { name: "Delete" }).click();

      await expect(alert).toBeHidden();
      await expect(page.getByRole("row", { name: /Delete me/ })).toHaveCount(0);
      await expect(
        page.getByRole("row", { name: /Main Account/ }),
      ).toBeVisible();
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

      await expect(page.getByRole("row", { name: /Main Account/ })).toHaveCount(
        0,
      );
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

      await expect(
        page.getByText("Failed to delete bank account"),
      ).toBeVisible();
      // The confirmation stays open after a failure; close it to inspect the table.
      await expect(alert).toBeVisible();
      await alert.getByRole("button", { name: "Cancel" }).click();
      await expect(alert).toBeHidden();
      await expect(
        page.getByRole("row", { name: /Main Account/ }),
      ).toBeVisible();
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
      await expect(
        page.getByRole("row", { name: /Main Account/ }),
      ).toBeVisible();
      expect(await countBankAccounts("Main Account")).toBe(1);
    });
  });

  test.describe("List", () => {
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
      await expect(rainyDay.locator('[data-slot="avatar-badge"]')).toHaveCount(
        0,
      );
    });

    test("filters bank accounts with the search box", async ({ page }) => {
      await createBankAccount({
        name: "Rainy Day",
        iban: "PT50000201231234567890154",
        type: "SAVINGS",
        isDefault: false,
      });

      await page.goto("/bank-accounts");
      await expect(
        page.getByRole("row", { name: /Main Account/ }),
      ).toBeVisible();

      await page.getByPlaceholder("Search bank accounts...").fill("Rainy");

      await expect(page.getByRole("row", { name: /Rainy Day/ })).toBeVisible();
      await expect(page.getByRole("row", { name: /Main Account/ })).toHaveCount(
        0,
      );
    });

    test("finds bank accounts by IBAN with the search box", async ({
      page,
    }) => {
      await createBankAccount({
        name: "Rainy Day",
        iban: "PT50000201231234567890154",
        type: "SAVINGS",
        isDefault: false,
      });

      await page.goto("/bank-accounts");
      await expect(
        page.getByRole("row", { name: /Main Account/ }),
      ).toBeVisible();

      // The IBAN is not part of the account name, so only an IBAN match can find it.
      await page.getByPlaceholder("Search bank accounts...").fill("7890154");

      await expect(page.getByRole("row", { name: /Rainy Day/ })).toBeVisible();
      await expect(page.getByRole("row", { name: /Main Account/ })).toHaveCount(
        0,
      );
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
  });
});
