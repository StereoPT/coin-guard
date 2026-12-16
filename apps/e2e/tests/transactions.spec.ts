import { expect, test } from "../src/fixtures";
import {
  countTransactions,
  createTransaction,
  getTransaction,
} from "../src/seed";
import {
  openAddTransactionDialog,
  openEditTransactionDialog,
} from "../src/transactionsDialogs";

test.describe("Transactions", () => {
  test.describe("Add", () => {
    test("adds a transaction", async ({ page }) => {
      await page.goto("/transactions");
      const dialog = await openAddTransactionDialog(page);
      await expect(dialog).toBeVisible();

      // Dates in the future are disabled, so pick the 1st of the current month.
      await dialog.getByRole("button", { name: "Date", exact: true }).click();
      await page
        .locator("button[data-day]:enabled")
        .getByText("1", { exact: true })
        .click();
      await page.keyboard.press("Escape");

      await dialog.getByLabel("Type").click();
      await page.getByRole("option", { name: "Debit" }).click();

      await dialog.getByLabel("Description").fill("Coffee beans");
      await dialog.getByLabel("Amount").fill("12.5");
      await dialog.getByLabel("Balance").fill("987.5");

      await dialog.getByRole("button", { name: "Select a Category" }).click();
      await page.getByRole("option", { name: "Groceries" }).click();

      await dialog.getByRole("button", { name: "Add Transaction" }).click();

      await expect(dialog).toBeHidden();
      const row = page.getByRole("row", { name: /Coffee beans/ });
      await expect(row).toBeVisible();
      await expect(row).toContainText("Groceries");
      await expect(row).toContainText("12,50");
      expect(await countTransactions("Coffee beans")).toBe(1);
    });

    test("does not create a transaction when required fields are missing", async ({
      page,
    }) => {
      await page.goto("/transactions");
      const dialog = await openAddTransactionDialog(page);

      await dialog.getByLabel("Description").fill("Incomplete");
      await dialog.getByRole("button", { name: "Add Transaction" }).click();

      // Date and type are required, so the dialog stays open with the form invalid.
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("alert").first()).toBeVisible();
      expect(await countTransactions()).toBe(0);
    });

    test("does not create a transaction without a description", async ({
      page,
    }) => {
      await page.goto("/transactions");
      const dialog = await openAddTransactionDialog(page);

      await dialog.getByRole("button", { name: "Date", exact: true }).click();
      await page
        .locator("button[data-day]:enabled")
        .getByText("1", { exact: true })
        .click();
      await page.keyboard.press("Escape");
      await dialog.getByLabel("Type").click();
      await page.getByRole("option", { name: "Debit" }).click();
      await dialog.getByLabel("Amount").fill("5");
      await dialog.getByRole("button", { name: "Add Transaction" }).click();

      // The description is required, so the dialog stays open with the form invalid.
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("alert").first()).toBeVisible();
      expect(await countTransactions()).toBe(0);
    });
  });

  test.describe("Edit", () => {
    test("edits a transaction", async ({ page, seed }) => {
      await createTransaction({
        accountId: seed.accountId,
        description: "Old description",
        amount: 20,
      });

      await page.goto("/transactions");
      const dialog = await openEditTransactionDialog(page, "Old description");
      await expect(dialog.getByLabel("Description")).toHaveValue(
        "Old description",
      );

      await dialog.getByLabel("Description").fill("New description");
      await dialog.getByLabel("Amount").fill("35");
      await dialog.getByRole("button", { name: "Edit Transaction" }).click();

      await expect(dialog).toBeHidden();
      const row = page.getByRole("row", { name: /New description/ });
      await expect(row).toContainText("35,00");
      await expect(page.getByText("Old description")).toHaveCount(0);
      expect(await countTransactions("Old description")).toBe(0);
      expect(await countTransactions("New description")).toBe(1);
    });

    test("edits a transaction's type and category", async ({ page, seed }) => {
      await createTransaction({
        accountId: seed.accountId,
        description: "Refund",
        type: "DEBIT",
        amount: 15,
      });

      await page.goto("/transactions");
      const dialog = await openEditTransactionDialog(page, "Refund");
      await expect(dialog.getByLabel("Description")).toHaveValue("Refund");

      await dialog.getByLabel("Type").click();
      await page.getByRole("option", { name: "Credit" }).click();
      await dialog.getByRole("button", { name: "Select a Category" }).click();
      await page.getByRole("option", { name: "Salary" }).click();
      await dialog.getByRole("button", { name: "Edit Transaction" }).click();

      await expect(dialog).toBeHidden();
      const row = page.getByRole("row", { name: /Refund/ });
      await expect(row).toContainText("Salary");
      await expect(row.locator('[data-slot="amount"]')).toHaveClass(
        /text-green-600/,
      );

      const saved = await getTransaction("Refund");
      expect(saved?.type).toBe("CREDIT");
      expect(saved?.category?.name).toBe("Salary");
    });

    test("keeps the transaction unchanged when the edit is cancelled", async ({
      page,
      seed,
    }) => {
      await createTransaction({
        accountId: seed.accountId,
        description: "Untouched",
      });

      await page.goto("/transactions");
      const dialog = await openEditTransactionDialog(page, "Untouched");
      await dialog.getByLabel("Description").fill("Changed");
      await dialog.getByRole("button", { name: "Cancel" }).click();

      await expect(dialog).toBeHidden();
      await expect(page.getByRole("row", { name: /Untouched/ })).toBeVisible();
      expect(await countTransactions("Changed")).toBe(0);
    });
  });

  test.describe("Delete", () => {
    test("deletes a transaction", async ({ page, seed }) => {
      await createTransaction({
        accountId: seed.accountId,
        description: "Delete me",
      });
      await createTransaction({
        accountId: seed.accountId,
        description: "Keep me",
      });

      await page.goto("/transactions");
      await page.getByRole("button", { name: "Delete Delete me" }).click();

      const alert = page.getByRole("alertdialog");
      await expect(alert).toContainText("Delete me");
      await alert.getByRole("button", { name: "Delete" }).click();

      await expect(alert).toBeHidden();
      await expect(page.getByRole("row", { name: /Delete me/ })).toHaveCount(0);
      await expect(page.getByRole("row", { name: /Keep me/ })).toBeVisible();
      expect(await countTransactions("Delete me")).toBe(0);
      expect(await countTransactions("Keep me")).toBe(1);
    });

    test("keeps the transaction when the delete is cancelled", async ({
      page,
      seed,
    }) => {
      await createTransaction({
        accountId: seed.accountId,
        description: "Keep me too",
      });

      await page.goto("/transactions");
      await page.getByRole("button", { name: "Delete Keep me too" }).click();

      const alert = page.getByRole("alertdialog");
      await alert.getByRole("button", { name: "Cancel" }).click();

      await expect(alert).toBeHidden();
      await expect(
        page.getByRole("row", { name: /Keep me too/ }),
      ).toBeVisible();
      expect(await countTransactions("Keep me too")).toBe(1);
    });
  });

  test.describe("List", () => {
    test("lists seeded transactions", async ({ page, seed }) => {
      await createTransaction({
        accountId: seed.accountId,
        categoryId: seed.groceriesId,
        description: "Supermarket run",
        amount: 42.5,
      });

      await createTransaction({
        accountId: seed.accountId,
        description: "Mystery charge",
        amount: 7,
      });

      await page.goto("/transactions");

      const supermarket = page.getByRole("row", { name: /Supermarket run/ });
      await expect(supermarket).toBeVisible();
      await expect(supermarket).toContainText("Groceries");
      await expect(supermarket).toContainText("42,50");

      const mystery = page.getByRole("row", { name: /Mystery charge/ });
      await expect(mystery).toContainText("Uncategorized");
    });

    test("shows credit and transfer amounts with their own variant", async ({
      page,
      seed,
    }) => {
      await createTransaction({
        accountId: seed.accountId,
        description: "Monthly salary",
        type: "CREDIT",
        amount: 1500,
      });
      await createTransaction({
        accountId: seed.accountId,
        description: "To savings",
        type: "TRANSFER",
        amount: 200,
      });
      await createTransaction({
        accountId: seed.accountId,
        description: "Lunch",
        type: "DEBIT",
        amount: 9,
      });

      await page.goto("/transactions");

      const amountOf = (description: RegExp) =>
        page
          .getByRole("row", { name: description })
          .locator('[data-slot="amount"]');

      await expect(amountOf(/Monthly salary/)).toContainText("1500,00");
      await expect(amountOf(/Monthly salary/)).toHaveClass(/text-green-600/);
      await expect(amountOf(/To savings/)).toContainText("200,00");
      await expect(amountOf(/To savings/)).toHaveClass(/text-slate-600/);
      await expect(amountOf(/Lunch/)).toHaveClass(/text-red-600/);
    });

    test("filters transactions with the search box", async ({ page, seed }) => {
      await createTransaction({
        accountId: seed.accountId,
        description: "Supermarket run",
      });
      await createTransaction({
        accountId: seed.accountId,
        description: "Monthly rent",
      });

      await page.goto("/transactions");
      await expect(
        page.getByRole("row", { name: /Monthly rent/ }),
      ).toBeVisible();

      await page.getByPlaceholder("Search transactions...").fill("Super");

      await expect(
        page.getByRole("row", { name: /Supermarket run/ }),
      ).toBeVisible();
      await expect(page.getByRole("row", { name: /Monthly rent/ })).toHaveCount(
        0,
      );
    });

    test("shows the empty state when there are no transactions", async ({
      page,
    }) => {
      await page.goto("/transactions");

      await expect(page.getByText("No transactions added yet")).toBeVisible();
    });
  });

  test.describe("Details", () => {
    test("opens the transaction details page", async ({ page, seed }) => {
      await createTransaction({
        accountId: seed.accountId,
        categoryId: seed.groceriesId,
        description: "Weekly shop",
        type: "DEBIT",
        amount: 64.2,
        date: new Date("2026-03-15T12:00:00"),
        note: "Bought for the party",
      });

      await page.goto("/transactions");
      await page.getByRole("link", { name: /Weekly shop/ }).click();

      await expect(page).toHaveURL(/\/transactions\/[\w-]+$/);
      await expect(
        page.getByRole("heading", { name: "Transaction Details" }),
      ).toBeVisible();
      await expect(page.getByText("Weekly shop").first()).toBeVisible();
      await expect(page.getByText("debit", { exact: true })).toBeVisible();
      await expect(page.getByText("Main Account")).toBeVisible();
      await expect(page.getByText("March 15th, 2026")).toBeVisible();
      await expect(page.getByText("Groceries")).toBeVisible();
      await expect(page.getByText("Bought for the party")).toBeVisible();
    });
  });
});
