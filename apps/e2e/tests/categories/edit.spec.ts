import { openEditCategoryDialog } from "../../src/categoriesDialogs";
import { expect, test } from "../../src/fixtures";
import { countCategories, createCategory, getCategory } from "../../src/seed";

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
