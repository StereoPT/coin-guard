import type { Bank } from "@coin-guard/db";
import { caParser } from "./ca";
import { cgdParser } from "./cgd";
import type { BankParser } from "./types";

// Keyed by the Prisma enum: adding a Bank without a parser is a type error
const bankParsers = {
  CGD: cgdParser,
  CA: caParser,
} as const satisfies Record<Bank, BankParser>;

export const getBankParser = (bank: Bank): BankParser => bankParsers[bank];
