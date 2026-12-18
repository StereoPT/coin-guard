import { EditTransaction } from "@/actions/transactions/EditTransaction";
import { getQueryClient } from "@/lib/getQueryClient";
import { invalidateTransactionData } from "@/lib/invalidateTransactionData";
import type { editTransactionSchemaType } from "@/schemas/transactions";
import { toast } from "@coin-guard/ui";
import { useMutation } from "@tanstack/react-query";

export const useEditTransaction = (transactionId: string) => {
  const queryClient = getQueryClient();
  const toastId = `edit-transaction-${transactionId}`;

  return useMutation({
    mutationFn: (data: editTransactionSchemaType) => {
      toast.loading("Editing transaction...", {
        description: "",
        id: toastId,
      });

      return EditTransaction(transactionId, data);
    },
    onSuccess: () => {
      toast.success("Transaction edited", {
        description: "",
        id: toastId,
      });

      invalidateTransactionData(queryClient);
    },
    onError: ({ message }) => {
      toast.error("Failed to edit transaction", {
        description: message ?? "Please try again later",
        id: toastId,
      });
    },
  });
};
