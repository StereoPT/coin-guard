"use client";

import { LoadingState } from "@/components/LoadingState";
import { TransactionFormFields } from "@/components/transactions/TransactionFormFields";
import { FormType } from "@/constants/forms";
import { useEditTransaction } from "@/hooks/transactions/useEditTransaction";
import { useGetTransaction } from "@/hooks/transactions/useGetTransaction";
import {
  defaultTransactionValues,
  editTransactionSchema,
  type editTransactionSchemaType,
} from "@/schemas/transactions";
import type { WithTrigger } from "@/types/dialogs";
import type { TransactionWithRelations } from "@/types/transactions";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Spinner,
} from "@coin-guard/ui";
import { Edit } from "@coin-guard/ui/icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

type EditTransactionDialogProps = {
  transactionId: string;
  /** Already-loaded row; when given, the dialog skips fetching by id. */
  transaction?: TransactionWithRelations;
} & WithTrigger;

export const EditTransactionDialog = ({
  open,
  onOpenChange,
  trigger,
  transactionId,
  transaction: preloadedTransaction,
}: EditTransactionDialogProps) => {
  const formId = "edit-transaction";
  const [dialogOpen, setDialogOpen] = useState(open ?? false);

  const { data: fetchedTransaction, isPending: isFetchingTransaction } =
    useGetTransaction(transactionId, { enabled: !preloadedTransaction });

  const transaction = preloadedTransaction ?? fetchedTransaction;
  const isLoadingTransaction = !transaction && isFetchingTransaction;

  const form = useForm<editTransactionSchemaType>({
    resolver: zodResolver(editTransactionSchema),
    defaultValues: defaultTransactionValues,
    values: transaction
      ? {
          date: transaction.date,
          description: transaction.description,
          type: transaction.type,
          amount: transaction.amount,
          balance: transaction.balance,
          note: transaction.note ?? "",
          categoryId: transaction.categoryId ?? undefined,
          accountId: transaction.accountId ?? undefined,
        }
      : undefined,
    resetOptions: { keepDirtyValues: true },
  });

  const { mutateAsync, isPending } = useEditTransaction(transactionId);

  const handleOpenChange = useCallback(
    (prevOpen: boolean) => {
      if (!trigger) {
        onOpenChange(prevOpen);
      }

      setDialogOpen(prevOpen);
    },
    [trigger, onOpenChange],
  );

  const onSubmit = useCallback(
    async (values: editTransactionSchemaType) => {
      await mutateAsync(values);
      handleOpenChange(false);
    },
    [mutateAsync, handleOpenChange],
  );

  return (
    <Dialog onOpenChange={handleOpenChange} open={dialogOpen}>
      {trigger && (
        <DialogTrigger render={<Button />}>
          <Edit />
          Edit Transaction
        </DialogTrigger>
      )}
      <DialogContent className="max-w-2xl!" finalFocus={false}>
        <DialogHeader>
          <DialogTitle>Edit Transaction</DialogTitle>
          <DialogDescription>Edit your transaction</DialogDescription>
        </DialogHeader>

        <FormProvider {...form}>
          <form id={formId} onSubmit={form.handleSubmit(onSubmit)}>
            {isLoadingTransaction ? (
              <LoadingState />
            ) : (
              <TransactionFormFields formId={formId} formType={FormType.EDIT} />
            )}
          </form>
        </FormProvider>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancel
          </DialogClose>
          <Button disabled={isPending} form={formId} type="submit">
            {isPending && <Spinner />}
            Edit Transaction
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
