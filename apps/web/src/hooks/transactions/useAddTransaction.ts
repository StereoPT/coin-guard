import { AddTransaction } from "@/actions/transactions/AddTransaction";
import { getQueryClient } from "@/lib/getQueryClient";
import { invalidateTransactionData } from "@/lib/invalidateTransactionData";
import type { addTransactionSchemaType } from "@/schemas/transactions";
import { toast } from "@coin-guard/ui";
import { useMutation } from "@tanstack/react-query";

export const useAddTransaction = () => {
  const queryClient = getQueryClient();
  const toastId = "add-transaction";

  return useMutation({
    mutationFn: (data: addTransactionSchemaType) => {
      toast.loading("Creating transaction...", {
        description: "",
        id: toastId,
      });

      return AddTransaction(data);
    },
    onSuccess: () => {
      toast.success("Transaction added", {
        description: "",
        id: toastId,
      });

      invalidateTransactionData(queryClient);
    },
    onError: ({ message }) => {
      toast.error("Failed to add transaction", {
        description: message ?? "Please try again later",
        id: toastId,
      });
    },
  });
};
