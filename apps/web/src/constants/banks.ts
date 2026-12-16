import { Bank } from "@coin-guard/db";

// Typed on the Prisma enum: adding a Bank without a logo entry is a type error.
// The files live in public/banks/. Until a file exists, the Avatar falls back
// to the bank's initials.
export const BANK_LOGOS = {
  CGD: "/banks/cgd.png",
  CA: "/banks/ca.png",
} as const satisfies Record<Bank, string>;

export const BANK_OPTIONS = Object.values(Bank).map((bank) => ({
  value: bank,
  label: bank,
  logo: BANK_LOGOS[bank],
}));
