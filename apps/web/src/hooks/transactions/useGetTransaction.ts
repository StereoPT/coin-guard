import { getTransactionOptions } from "@/lib/queryOptions/transactions";
import { useQuery } from "@tanstack/react-query";

type UseGetTransactionOptions = {
  enabled?: boolean;
};

export const useGetTransaction = (
  transactionId: string,
  { enabled = true }: UseGetTransactionOptions = {},
) => {
  return useQuery({ ...getTransactionOptions(transactionId), enabled });
};
