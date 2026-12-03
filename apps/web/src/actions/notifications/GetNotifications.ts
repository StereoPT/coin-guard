"use server";

import { GetTransactionCountForDate } from "@/actions/analytics/dashboard/GetTransactionCountForDate";

import { GetUncategorizedCountForDate } from "@/actions/analytics/dashboard/GetUncategorizedCountForDate";
import type { Notification } from "@/types/notifications";
import { endOfMonth, format, startOfMonth, subMonths } from "date-fns";

export const GetNotifications = async (): Promise<Notification[]> => {
  const lastMonth = subMonths(new Date(), 1);
  const lastMonthRange = {
    gte: startOfMonth(lastMonth),
    lte: endOfMonth(lastMonth),
  };
  const [lastMonthTransactionCount, lastMonthUncategorizedCount] =
    await Promise.all([
      GetTransactionCountForDate(lastMonthRange),
      GetUncategorizedCountForDate(lastMonthRange),
    ]);

  const notifications: Notification[] = [];

  if (lastMonthTransactionCount === 0) {
    notifications.push({
      id: "monthly-import-reminder",
      type: "MONTHLY_IMPORT_REMINDER",
      title: `No transactions for ${format(lastMonth, "MMMM yyyy")}`,
      description: "Import your bank statement to keep everything up to date.",
    });
  }

  if (lastMonthUncategorizedCount > 0) {
    const noun =
      lastMonthUncategorizedCount === 1 ? "transaction" : "transactions";

    notifications.push({
      id: "uncategorized-transactions",
      type: "UNCATEGORIZED_TRANSACTIONS",
      title: `${lastMonthUncategorizedCount} uncategorized ${noun} in ${format(lastMonth, "MMMM yyyy")}`,
      description: "Review them in Transactions to finish closing the month.",
    });
  }

  return notifications;
};
