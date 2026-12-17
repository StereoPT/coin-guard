import { getCategoryOptions } from "@/lib/queryOptions/categories";
import { useQuery } from "@tanstack/react-query";

type UseGetCategoryOptions = {
  enabled?: boolean;
};

export const useGetCategory = (
  categoryId: string,
  { enabled = true }: UseGetCategoryOptions = {},
) => {
  return useQuery({ ...getCategoryOptions(categoryId), enabled });
};
