import { ApplyLookupDescription } from "@/actions/etl/descriptions/ApplyLookupDescription";
import { KEYS } from "@/constants/queryKeys";
import { getQueryClient } from "@/lib/getQueryClient";
import { toast } from "@coin-guard/ui";
import { useMutation } from "@tanstack/react-query";

export const useApplyLookupDescription = (lookupDescriptionId: string) => {
  const queryClient = getQueryClient();
  const toastId = `apply-lookup-description-${lookupDescriptionId}`;

  return useMutation({
    mutationFn: () => {
      toast.loading("Applying lookup description...", {
        description: "",
        id: toastId,
      });

      return ApplyLookupDescription(lookupDescriptionId);
    },
    onSuccess: () => {
      toast.success("Lookup description applied", {
        description: "",
        id: toastId,
      });

      queryClient.invalidateQueries({ queryKey: KEYS.transactions });
    },
    onError: ({ message }) => {
      toast.error("Failed to apply lookup description", {
        description: message ?? "Please try again later",
        id: toastId,
      });
    },
  });
};
