import { ParseTransaction } from "@/actions/transactions/ParseTransaction";
import type { Bank } from "@coin-guard/db";
import { toast } from "@coin-guard/ui";
import { useMutation } from "@tanstack/react-query";

type parseTransactionType = {
  file: File;
  bank: Bank;
};

export const useParseTransaction = () => {
  const toastId = "parse-transactions";

  return useMutation({
    mutationFn: async (parseData: parseTransactionType) => {
      const formData = new FormData();

      formData.append("file", parseData.file);
      formData.append("bank", parseData.bank);

      return ParseTransaction(formData);
    },
    onError: ({ message }) => {
      toast.error("Failed to parse file", {
        description: message ?? "Please try again later",
        id: toastId,
      });
    },
  });
};
