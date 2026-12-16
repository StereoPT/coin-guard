import {
  openAddCategoryDialog,
  openEditCategoryDialog,
} from "../src/categoriesDialogs";
import { expect, test } from "../src/fixtures";
import {
  countCategories,
  createCategory,
  createTransaction,
  getCategory,
  getTransactionCategoryId,
} from "../src/seed";

test.describe("Categories", () => {
  test.describe("Add", () => {
    test("adds a category with a budget", async ({ page }) => {
      await page.goto("/categories");
      const dialog = await openAddCategoryDialog(page);
      await expect(dialog).toBeVisible();

      await dialog.getByLabel("Name").fill("Utilities");
      await dialog.getByLabel("Monthly Budget").fill("80");
      await dialog.getByRole("button", { name: "Add Category" }).click();

      await expect(dialog).toBeHidden();
      const row = page.getByRole("row", { name: /Utilities/ });
      await expect(row).toBeVisible();
      await expect(row).toContainText("80,00");

      const saved = await getCategory("Utilities");
      expect(saved?.budgetAmount).toBe(80);
    });

    test("adds a category without a budget", async ({ page }) => {
      await page.goto("/categories");
      const dialog = await openAddCategoryDialog(page);

      await dialog.getByLabel("Name").fill("Gifts");
      await dialog.getByRole("button", { name: "Add Category" }).click();

      await expect(dialog).toBeHidden();
      await expect(page.getByRole("row", { name: /Gifts/ })).toContainText(
        "N/A",
      );

      const saved = await getCategory("Gifts");
      expect(saved?.budgetAmount).toBeNull();
    });

    test("does not create a category when the name is missing", async ({
      page,
    }) => {
      await page.goto("/categories");
      const dialog = await openAddCategoryDialog(page);

      await dialog.getByLabel("Monthly Budget").fill("25");
      await dialog.getByRole("button", { name: "Add Category" }).click();

      // The name is required, so the dialog stays open with the form invalid.
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("alert").first()).toBeVisible();
      // Only the two seeded categories (Groceries and Salary) exist.
      expect(await countCategories()).toBe(2);
    });

    test("does not create a category with a negative budget", async ({
      page,
    }) => {
      await page.goto("/categories");
      const dialog = await openAddCategoryDialog(page);

      await dialog.getByLabel("Name").fill("Negative");
      await dialog.getByLabel("Monthly Budget").fill("-5");
      await dialog.getByRole("button", { name: "Add Category" }).click();

      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("alert").first()).toBeVisible();
      expect(await countCategories("Negative")).toBe(0);
    });
  });

  test.describe("Edit", () => {
    test("edits a category's name and budget", async ({ page }) => {
      await createCategory("Old name", 40);

      await page.goto("/categories");
      const dialog = await openEditCategoryDialog(page, "Old name");
      await expect(dialog.getByLabel("Name")).toHaveValue("Old name");
      await expect(dialog.getByLabel("Monthly Budget")).toHaveValue("40");

      await dialog.getByLabel("Name").fill("New name");
      await dialog.getByLabel("Monthly Budget").fill("75");
      await dialog.getByRole("button", { name: "Edit Category" }).click();

      await expect(dialog).toBeHidden();
      const row = page.getByRole("row", { name: /New name/ });
      await expect(row).toContainText("75,00");
      await expect(page.getByText("Old name")).toHaveCount(0);
      expect(await countCategories("Old name")).toBe(0);

      const saved = await getCategory("New name");
      expect(saved?.budgetAmount).toBe(75);
    });

    test("removes a category's budget", async ({ page }) => {
      await createCategory("Budgeted", 60);

      await page.goto("/categories");
      const dialog = await openEditCategoryDialog(page, "Budgeted");
      await expect(dialog.getByLabel("Monthly Budget")).toHaveValue("60");

      await dialog.getByLabel("Monthly Budget").fill("");
      await dialog.getByRole("button", { name: "Edit Category" }).click();

      await expect(dialog).toBeHidden();
      await expect(page.getByRole("row", { name: /Budgeted/ })).toContainText(
        "N/A",
      );

      const saved = await getCategory("Budgeted");
      expect(saved?.budgetAmount).toBeNull();
    });

    test("keeps the category unchanged when the edit is cancelled", async ({
      page,
    }) => {
      await createCategory("Untouched", 10);

      await page.goto("/categories");
      const dialog = await openEditCategoryDialog(page, "Untouched");
      await dialog.getByLabel("Name").fill("Changed");
      await dialog.getByRole("button", { name: "Cancel" }).click();

      await expect(dialog).toBeHidden();
      await expect(page.getByRole("row", { name: /Untouched/ })).toBeVisible();
      expect(await countCategories("Changed")).toBe(0);
    });
  });

  test.describe("Delete", () => {
    test("deletes a category", async ({ page }) => {
      await page.goto("/categories");
      await page.getByRole("button", { name: "Delete Groceries" }).click();

      const alert = page.getByRole("alertdialog");
      await expect(alert).toContainText("Groceries");
      await alert.getByRole("button", { name: "Delete" }).click();

      await expect(alert).toBeHidden();
      await expect(page.getByRole("row", { name: /Groceries/ })).toHaveCount(0);
      await expect(page.getByRole("row", { name: /Salary/ })).toBeVisible();
      expect(await countCategories("Groceries")).toBe(0);
      expect(await countCategories("Salary")).toBe(1);
    });

    test("deleting a category leaves its transactions uncategorized", async ({
      page,
      seed,
    }) => {
      await createTransaction({
        accountId: seed.accountId,
        categoryId: seed.groceriesId,
        description: "Weekly shop",
      });

      await page.goto("/categories");
      await page.getByRole("button", { name: "Delete Groceries" }).click();
      await page
        .getByRole("alertdialog")
        .getByRole("button", { name: "Delete" })
        .click();
      await expect(page.getByRole("row", { name: /Groceries/ })).toHaveCount(0);

      // The DB write can land a moment after the row leaves the table.
      await expect
        .poll(() => getTransactionCategoryId("Weekly shop"))
        .toBeNull();

      await page.goto("/transactions");
      await expect(
        page.getByRole("row", { name: /Weekly shop/ }),
      ).toContainText("Uncategorized");
    });

    test("keeps the category when the delete is cancelled", async ({
      page,
    }) => {
      await page.goto("/categories");
      await page.getByRole("button", { name: "Delete Salary" }).click();

      const alert = page.getByRole("alertdialog");
      await alert.getByRole("button", { name: "Cancel" }).click();

      await expect(alert).toBeHidden();
      await expect(page.getByRole("row", { name: /Salary/ })).toBeVisible();
      expect(await countCategories("Salary")).toBe(1);
    });
  });

  test.describe("List", () => {
    test("lists seeded categories with their budgets", async ({ page }) => {
      await createCategory("Rent", 650);

      await page.goto("/categories");

      const rent = page.getByRole("row", { name: /Rent/ });
      await expect(rent).toBeVisible();
      await expect(rent).toContainText("650,00");

      // Seeded without a budget.
      await expect(page.getByRole("row", { name: /Groceries/ })).toContainText(
        "N/A",
      );
      await expect(page.getByRole("row", { name: /Salary/ })).toContainText(
        "N/A",
      );
    });

    test("filters categories with the search box", async ({ page }) => {
      await createCategory("Rent", 650);

      await page.goto("/categories");
      await expect(page.getByRole("row", { name: /Groceries/ })).toBeVisible();

      await page.getByPlaceholder("Search categories...").fill("Ren");

      await expect(page.getByRole("row", { name: /Rent/ })).toBeVisible();
      await expect(page.getByRole("row", { name: /Groceries/ })).toHaveCount(0);
      await expect(page.getByRole("row", { name: /Salary/ })).toHaveCount(0);
    });

    test("shows the empty state when there are no categories", async ({
      page,
    }) => {
      await page.goto("/categories");
      for (const name of ["Groceries", "Salary"]) {
        await page.getByRole("button", { name: `Delete ${name}` }).click();
        await page
          .getByRole("alertdialog")
          .getByRole("button", { name: "Delete" })
          .click();
        await expect(
          page.getByRole("row", { name: new RegExp(name) }),
        ).toHaveCount(0);
      }

      await expect(page.getByText("No categories added yet")).toBeVisible();
    });
  });

  test.describe("Details", () => {
    test("opens the category details page", async ({ page, seed }) => {
      await createTransaction({
        accountId: seed.accountId,
        categoryId: seed.groceriesId,
        description: "Weekly shop",
        type: "DEBIT",
        amount: 30,
        date: new Date(),
      });

      await page.goto("/categories");
      await page.getByRole("link", { name: "Groceries" }).click();

      await expect(page).toHaveURL(/\/categories\/[\w-]+$/);
      await expect(
        page.getByRole("heading", { name: "Category Details" }),
      ).toBeVisible();
      await expect(page.getByText("Groceries").first()).toBeVisible();
      await expect(
        page.getByText("No budget set for this category"),
      ).toBeVisible();
    });

    test("shows the budget on the details page", async ({ page }) => {
      const categoryId = await createCategory("Rent", 650);

      await page.goto(`/categories/${categoryId}`);

      await expect(page.getByText("650,00 € / month")).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Set a Budget" }),
      ).toHaveCount(0);
    });

    test("sets a budget from the details page", async ({ page, seed }) => {
      await page.goto(`/categories/${seed.groceriesId}`);

      await page.getByRole("button", { name: "Set a Budget" }).click();
      const dialog = page.getByRole("dialog", { name: "Edit Category" });
      await dialog.getByLabel("Monthly Budget").fill("300");
      await dialog.getByRole("button", { name: "Edit Category" }).click();

      await expect(dialog).toBeHidden();
      await expect(page.getByText("300,00 € / month")).toBeVisible();
    });
  });
});
