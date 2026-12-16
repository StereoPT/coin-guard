import type { Bank, TransactionType } from "@coin-guard/db";

export type SeedBankAccount = {
  name?: string;
  iban?: string;
  bank?: Bank;
  type?: "CHECKING" | "SAVINGS";
  isDefault?: boolean;
};

export type SeedTransaction = {
  accountId: string;
  description: string;
  type?: TransactionType;
  amount?: number;
  balance?: number;
  date?: Date;
  categoryId?: string | null;
  note?: string | null;
};
