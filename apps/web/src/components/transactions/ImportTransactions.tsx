"use client";

import { EditableDataTable } from "@/components/editableDataTable/EditableDataTable";
import { ConfirmImportDialog } from "@/components/transactions/dialogs/ConfirmImportDialog";
import { editableTransactionColumns } from "@/constants/columns/editableTransactionColumns";
import { ROUTES } from "@/constants/routes";
import { useGetBankAccounts } from "@/hooks/bankAccounts/useGetBankAccounts";
import { useParseTransaction } from "@/hooks/transactions/useParseTransaction";
import {
  getBankFileAccept,
  toDropzoneAccept,
} from "@coin-guard/parser/bank-accept";
import { processedTransactionsAtom } from "@/store/transactionsStore";
import {
  Badge,
  Button,
  Dropzone,
  DropzoneContent,
  DropzoneEmptyState,
  FieldLabel,
  SearchableSelect,
} from "@coin-guard/ui";
import { useAtom } from "jotai";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export const ImportTransactions = () => {
  const [files, setFiles] = useState<File[] | undefined>();
  const [accountId, setAccountId] = useState<string | undefined>();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [transactions, setTransactions] = useAtom(processedTransactionsAtom);

  const { data: bankAccounts } = useGetBankAccounts();

  useEffect(() => {
    if (!bankAccounts || accountId) return;

    const defaultBankAccount = bankAccounts.find(
      (bankAccount) => bankAccount.isDefault,
    );

    if (defaultBankAccount) {
      setAccountId(defaultBankAccount.id);
    }
  }, [accountId, bankAccounts]);

  const hasPendingTransactions = transactions.length > 0;

  // Parsed rows only live in memory until confirmed, so ask the browser to
  // confirm before a refresh or tab close throws the review work away.
  useEffect(() => {
    if (!hasPendingTransactions) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasPendingTransactions]);

  const { mutateAsync: mutateParse, isPending } = useParseTransaction();

  const bankAccountOptions = useMemo(() => {
    if (!bankAccounts) return [];

    return bankAccounts.map((bankAccount) => {
      const label = bankAccount.alias;

      return {
        value: bankAccount.id,
        label: `${label} (${bankAccount.type})`,
        content: (
          <span className="flex items-center gap-2">
            {label}
            <Badge className="capitalize" variant="outline">
              {bankAccount.type.toLocaleLowerCase()}
            </Badge>
          </span>
        ),
      };
    });
  }, [bankAccounts]);

  const selectedAccount = bankAccounts?.find(
    (bankAccount) => bankAccount.id === accountId,
  );

  const accept = selectedAccount && getBankFileAccept(selectedAccount.alias);
  const dropzoneAccept = accept ? toDropzoneAccept(accept) : undefined;

  const handleAccountChange = (newAccountId?: string) => {
    if (newAccountId === accountId) return;

    setAccountId(newAccountId);
    setFiles(undefined);
    setTransactions([]);
  };

  const handleDrop = async (files: File[]) => {
    const file = files[0];

    if (!file || !selectedAccount) return;

    setFiles(files);

    try {
      const fileTransactions = await mutateParse({
        file,
        alias: selectedAccount.alias,
      });
      setTransactions(fileTransactions);
    } catch {
      setFiles(undefined);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 rounded-lg border p-4">
        <div className="flex items-center gap-4">
          <FieldLabel className="shrink-0" htmlFor="import-account">
            Bank Account
          </FieldLabel>
          <div className="min-w-0 flex-1">
            <SearchableSelect
              align="start"
              disabled={isPending}
              emptyPlaceholder="No bank account found."
              onChange={handleAccountChange}
              options={bankAccountOptions}
              placeholder="Select a Bank Account"
              searchPlaceholder="Search a bank account..."
              value={accountId}
            />
          </div>
        </div>

        <Dropzone
          accept={dropzoneAccept}
          disabled={isPending || !selectedAccount}
          multiple={false}
          onDrop={handleDrop}
          src={files}
        >
          <DropzoneEmptyState />
          <DropzoneContent />
        </Dropzone>
      </div>

      <EditableDataTable
        columns={editableTransactionColumns}
        data={transactions ?? []}
        getRowId={(transaction) => transaction.id}
      />

      <div className="flex justify-end gap-2">
        <Button
          nativeButton={false}
          render={<Link href={ROUTES.transactions} />}
          variant="outline"
        >
          Back
        </Button>
        <Button
          disabled={transactions.length <= 0 || !accountId}
          onClick={() => setConfirmOpen(true)}
        >
          Import
        </Button>
      </div>

      <ConfirmImportDialog
        account={selectedAccount}
        accountId={accountId}
        open={confirmOpen}
        setOpen={setConfirmOpen}
        transactions={transactions}
      />
    </div>
  );
};
