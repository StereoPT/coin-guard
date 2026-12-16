import { BankAccountAvatar } from "@/components/bankAccounts/BankAccountAvatar";
import type { BankAccount } from "@coin-guard/db";
import { Badge, type SelectOption } from "@coin-guard/ui";
import { useMemo } from "react";

export const useBankAccountOptions = (
  bankAccounts: BankAccount[] | undefined,
): SelectOption[] => {
  return useMemo(() => {
    if (!bankAccounts) return [];

    return bankAccounts.map((bankAccount) => ({
      value: bankAccount.id,
      label: `${bankAccount.bank} (${bankAccount.type})`,
      content: (
        <span className="flex items-center gap-2">
          <BankAccountAvatar bank={bankAccount.bank} size="sm" />
          {bankAccount.bank}
          <Badge className="capitalize" variant="outline">
            {bankAccount.type.toLocaleLowerCase()}
          </Badge>
        </span>
      ),
    }));
  }, [bankAccounts]);
};
