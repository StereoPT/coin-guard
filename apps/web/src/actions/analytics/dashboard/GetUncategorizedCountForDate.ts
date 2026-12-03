"use server";

import { prisma } from "@coin-guard/db/server";

export const GetUncategorizedCountForDate = async (dateFilter: {
  gte: Date;
  lte: Date;
}) => {
  const uncategorizedCount = await prisma.transaction.count({
    where: {
      date: dateFilter,
      categoryId: null,
    },
  });

  return uncategorizedCount;
};
