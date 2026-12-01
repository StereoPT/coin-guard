"use client";

import { AmountText } from "@/components/AmountText";
import { BankAccountAvatar } from "@/components/bankAccounts/BankAccountAvatar";
import { TransactionActions } from "@/components/transactions/TransactionActions";
import { ROUTES } from "@/constants/routes";
import { dateBetweenFilterFn } from "@/lib/dataTable";
import type { TransactionWithRelations } from "@/types/transactions";
import { Badge } from "@coin-guard/ui";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import Link from "next/link";

export const transactionColumns: ColumnDef<TransactionWithRelations>[] = [
  {
    accessorKey: "date",
    filterFn: dateBetweenFilterFn,
  },
  {
    accessorKey: "description",
    header: "Description",
    size: 420,
    cell: ({ row }) => {
      const { id, description, date, account } = row.original;

      return (
        <Link href={ROUTES.transaction(id)}>
          <div className="flex items-center gap-4">
            <BankAccountAvatar alias={account.alias} />
            <div className="flex flex-col">
              <div className="font-medium">{description}</div>
              <div className="text-xs text-muted-foreground">
                {format(date, "PPP")}
              </div>
            </div>
          </div>
        </Link>
      );
    },
  },
  { accessorKey: "type" },
  {
    id: "category",
    accessorFn: ({ category }) => category?.name ?? "Uncategorized",
    filterFn: "equalsString",
    header: "Category",
    size: 120,
    cell: ({ row }) => {
      const { category } = row.original;

      return (
        <Badge variant={category ? "outline" : "secondary"}>
          {category?.name ?? "Uncategorized"}
        </Badge>
      );
    },
  },
  {
    accessorKey: "amount",
    header: () => <div className="text-right">Amount</div>,
    size: 80,
    cell: ({ row }) => {
      const { type, amount } = row.original;

      return (
        <div className="flex justify-end">
          <AmountText amount={amount} type={type} />
        </div>
      );
    },
  },
  {
    accessorKey: "actions",
    header: () => null,
    size: 50,
    cell: ({ row }) => {
      const transaction = row.original;

      return <TransactionActions transaction={transaction} />;
    },
  },
];
