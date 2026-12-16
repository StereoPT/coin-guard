import type { Page } from "@playwright/test";

/** Opens the "Create Bank Account" dialog from the bank accounts page header. */
export async function openAddBankAccountDialog(page: Page) {
  await page.getByRole("button", { name: "Add Bank Account" }).click();

  return page.getByRole("dialog", { name: "Create Bank Account" });
}

/** Opens the "Edit Bank Account" dialog for the row with this name. */
export async function openEditBankAccountDialog(page: Page, name: string) {
  await page.getByRole("button", { name: `Edit ${name}` }).click();

  return page.getByRole("dialog", { name: "Edit Bank Account" });
}
