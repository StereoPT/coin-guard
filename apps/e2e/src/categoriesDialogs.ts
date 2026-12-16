import type { Page } from "@playwright/test";

/** Opens the "Create Category" dialog from the categories page header. */
export async function openAddCategoryDialog(page: Page) {
  await page.getByRole("button", { name: "Add Category" }).click();

  return page.getByRole("dialog", { name: "Create Category" });
}

/** Opens the "Edit Category" dialog for the row with this name. */
export async function openEditCategoryDialog(page: Page, name: string) {
  await page.getByRole("button", { name: `Edit ${name}` }).click();

  return page.getByRole("dialog", { name: "Edit Category" });
}
