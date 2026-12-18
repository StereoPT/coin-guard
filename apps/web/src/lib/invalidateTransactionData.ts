import { KEYS } from "@/constants/queryKeys";
import type { QueryClient } from "@tanstack/react-query";

export const invalidateTransactionData = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: KEYS.transactions }),
    queryClient.invalidateQueries({ queryKey: KEYS.categories }),
    queryClient.invalidateQueries({ queryKey: KEYS.analytics }),
    queryClient.invalidateQueries({ queryKey: KEYS.notifications }),
  ]);
