import { expect, test } from "../../src/fixtures";
import {
  countCategories,
  createTransaction,
  getTransactionCategoryId,
} from "../../src/seed";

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
  await expect.poll(() => getTransactionCategoryId("Weekly shop")).toBeNull();

  await page.goto("/transactions");
  await expect(page.getByRole("row", { name: /Weekly shop/ })).toContainText(
    "Uncategorized",
  );
});

test("keeps the category when the delete is cancelled", async ({ page }) => {
  await page.goto("/categories");
  await page.getByRole("button", { name: "Delete Salary" }).click();

  const alert = page.getByRole("alertdialog");
  await alert.getByRole("button", { name: "Cancel" }).click();

  await expect(alert).toBeHidden();
  await expect(page.getByRole("row", { name: /Salary/ })).toBeVisible();
  expect(await countCategories("Salary")).toBe(1);
});
