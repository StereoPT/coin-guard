import { Bank } from "@coin-guard/db";

export const BANK_LOGOS = {
  CGD: "/banks/cgd.png",
  CA: "/banks/ca.png",
} as const satisfies Record<Bank, string>;

export const BANK_OPTIONS = Object.values(Bank).map((bank) => ({
  value: bank,
  label: bank,
  logo: BANK_LOGOS[bank],
}));
