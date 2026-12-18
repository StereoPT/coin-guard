import { DeleteTransaction } from "@/actions/transactions/DeleteTransaction";
import { getQueryClient } from "@/lib/getQueryClient";
import { invalidateTransactionData } from "@/lib/invalidateTransactionData";
import { toast } from "@coin-guard/ui";
import { useMutation } from "@tanstack/react-query";

export const useDeleteTransaction = (transactionId: string) => {
  const queryClient = getQueryClient();
  const toastId = `delete-transaction-${transactionId}`;

  return useMutation({
    mutationFn: () => {
      toast.loading("Deleting transaction...", {
        description: "",
        id: toastId,
      });

      return DeleteTransaction(transactionId);
    },
    onSuccess: () => {
      toast.success("Transaction deleted", {
        description: "",
        id: toastId,
      });

      invalidateTransactionData(queryClient);
    },
    onError: ({ message }) => {
      toast.error("Failed to delete transaction", {
        description: message ?? "Please try again later",
        id: toastId,
      });
    },
  });
};
