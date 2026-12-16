import { faker } from "@faker-js/faker";
import {
  type BankAccount,
  BankAccountType,
  Bank,
} from "../generated/prisma/client";
import { buildFactory } from "../utils/buildFactory";

type FactoryBankAccount = Omit<BankAccount, "id" | "createdAt" | "updatedAt">;

const BANKS = [
  { bank: Bank.CGD, name: "Caixa Geral de Depósitos" },
  { bank: Bank.CA, name: "Crédito Agrícola" },
] as const;

export const BankAccountFactory = buildFactory<FactoryBankAccount>(() => {
  const bank = faker.helpers.arrayElement(BANKS);

  return {
    name: bank.name,
    bank: bank.bank,
    type: faker.helpers.enumValue(BankAccountType),
    iban: faker.finance.iban({ countryCode: "PT" }),
    isDefault: false,
  };
});
