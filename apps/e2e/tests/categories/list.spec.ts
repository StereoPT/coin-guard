import { expect, test } from "../../src/fixtures";
import { createCategory } from "../../src/seed";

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
  await expect(page.getByRole("row", { name: /Salary/ })).toContainText("N/A");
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

test("shows the empty state when there are no categories", async ({ page }) => {
  await page.goto("/categories");
  for (const name of ["Groceries", "Salary"]) {
    await page.getByRole("button", { name: `Delete ${name}` }).click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Delete" })
      .click();
    await expect(page.getByRole("row", { name: new RegExp(name) })).toHaveCount(
      0,
    );
  }

  await expect(page.getByText("No categories added yet")).toBeVisible();
});
