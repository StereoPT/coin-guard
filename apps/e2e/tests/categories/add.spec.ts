import { openAddCategoryDialog } from "../../src/categoriesDialogs";
import { expect, test } from "../../src/fixtures";
import { countCategories, getCategory } from "../../src/seed";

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
  await expect(page.getByRole("row", { name: /Gifts/ })).toContainText("N/A");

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

test("does not create a category with a negative budget", async ({ page }) => {
  await page.goto("/categories");
  const dialog = await openAddCategoryDialog(page);

  await dialog.getByLabel("Name").fill("Negative");
  await dialog.getByLabel("Monthly Budget").fill("-5");
  await dialog.getByRole("button", { name: "Add Category" }).click();

  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("alert").first()).toBeVisible();
  expect(await countCategories("Negative")).toBe(0);
});
