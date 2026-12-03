import { ImportTransaction } from "@/actions/transactions/ImportTransaction";
import { KEYS } from "@/constants/queryKeys";
import { getQueryClient } from "@/lib/getQueryClient";
import type { ProcessedTransaction } from "@coin-guard/parser";
import { toast } from "@coin-guard/ui";
import { useMutation } from "@tanstack/react-query";

type ImportTransactionArgs = {
  transactions: ProcessedTransaction[];
  accountId: string;
};

export const useImportTransaction = () => {
  const queryClient = getQueryClient();
  const toastId = "import-transactions";

  return useMutation({
    mutationFn: async ({ transactions, accountId }: ImportTransactionArgs) => {
      toast.loading("Importing transactions...", {
        description: "",
        id: toastId,
      });

      const result = await ImportTransaction(transactions, accountId);

      if (!result.success) {
        throw new Error(result.message);
      }

      return result;
    },
    onSuccess: () => {
      toast.success("Transactions imported", {
        description: "",
        id: toastId,
      });

      queryClient.invalidateQueries({ queryKey: KEYS.transactions });
      queryClient.invalidateQueries({ queryKey: KEYS.notifications });
    },
    onError: ({ message }) => {
      toast.error("Failed to import transactions", {
        description: message ?? "Please try again later",
        id: toastId,
      });
    },
  });
};
