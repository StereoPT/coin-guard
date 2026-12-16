import { expect, test } from "../../src/fixtures";
import { createCategory, createTransaction } from "../../src/seed";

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
  await expect(page.getByText("No budget set for this category")).toBeVisible();
});

test("shows the budget on the details page", async ({ page }) => {
  const categoryId = await createCategory("Rent", 650);

  await page.goto(`/categories/${categoryId}`);

  await expect(page.getByText("650,00 € / month")).toBeVisible();
  await expect(page.getByRole("button", { name: "Set a Budget" })).toHaveCount(
    0,
  );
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
