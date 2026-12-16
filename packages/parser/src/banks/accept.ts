// Pure data, no Node imports: safe to use from client components through
// the "@coin-guard/parser/bank-accept" export. Import only types from
// "@coin-guard/db" here: the db package must not end up in a client bundle.

import type { Bank } from "@coin-guard/db";

export type BankFileAccept = {
  extensions: readonly string[];
  mimeTypes: readonly string[];
};

const CSV_ACCEPT = {
  extensions: [".csv"],
  mimeTypes: ["text/csv"],
} as const satisfies BankFileAccept;

const XLSX_ACCEPT = {
  extensions: [".xlsx"],
  mimeTypes: [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
} as const satisfies BankFileAccept;

// Keyed by the Prisma enum: adding a Bank without an entry here is a type error
export const BANK_FILE_ACCEPT = {
  CGD: CSV_ACCEPT,
  CA: XLSX_ACCEPT,
} as const satisfies Record<Bank, BankFileAccept>;

export const getBankFileAccept = (bank: Bank): BankFileAccept =>
  BANK_FILE_ACCEPT[bank];

// Shape expected by the Dropzone `accept` prop: { mimeType: extensions[] }
export const toDropzoneAccept = (accept: BankFileAccept) =>
  Object.fromEntries(
    accept.mimeTypes.map((mimeType) => [mimeType, [...accept.extensions]]),
  );
