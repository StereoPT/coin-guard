"use client";

import { BankAccountAvatar } from "@/components/bankAccounts/BankAccountAvatar";
import { BANK_OPTIONS } from "@/constants/banks";
import type {
  addBankAccountSchemaType,
  editBankAccountSchemaType,
} from "@/schemas/bankAccounts";
import type { Bank } from "@coin-guard/db";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  Switch,
} from "@coin-guard/ui";
import { Controller, useFormContext } from "react-hook-form";

type BankAccountSchema = addBankAccountSchemaType | editBankAccountSchemaType;

const bankAccountTypeItems = [
  { value: "CHECKING", label: "Checking" },
  { value: "SAVINGS", label: "Savings" },
];

type BankAccountFormFieldsProps = {
  formId: string;
};

export const BankAccountFormFields = ({
  formId,
}: BankAccountFormFieldsProps) => {
  const { control } = useFormContext<BankAccountSchema>();

  return (
    <FieldGroup>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <Field>
            <FieldLabel htmlFor={`${formId}-name`}>Name</FieldLabel>
            <Input {...field} id={`${formId}-name`} placeholder="Name" />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <FieldGroup className="grid grid-cols-2 gap-4">
        <Controller
          control={control}
          name="bank"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={`${formId}-bank`}>Bank</FieldLabel>
              <Select
                items={BANK_OPTIONS}
                onValueChange={field.onChange}
                value={field.value ?? null}
              >
                <SelectTrigger className="w-full" id={`${formId}-bank`}>
                  <SelectValue placeholder="Bank">
                    {(bank: Bank | null) =>
                      bank ? (
                        <span className="flex items-center gap-2">
                          <BankAccountAvatar bank={bank} size="sm" />
                          {bank}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Bank</span>
                      )
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    <SelectLabel>Bank</SelectLabel>
                    {BANK_OPTIONS.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        <span className="flex items-center gap-2">
                          <BankAccountAvatar bank={value} size="sm" />
                          {label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="type"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel htmlFor={`${formId}-type`}>Type</FieldLabel>
              <Select
                items={bankAccountTypeItems}
                onValueChange={field.onChange}
                value={field.value ?? null}
              >
                <SelectTrigger className="w-full" id={`${formId}-type`}>
                  <SelectValue placeholder="Bank Account Type" />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    <SelectLabel>Bank Account Type</SelectLabel>
                    <SelectItem value="CHECKING">Checking</SelectItem>
                    <SelectItem value="SAVINGS">Savings</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>

      <Controller
        control={control}
        name="iban"
        render={({ field, fieldState }) => (
          <Field>
            <FieldLabel htmlFor={`${formId}-iban`}>IBAN</FieldLabel>
            <Input {...field} id={`${formId}-iban`} placeholder="IBAN" />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={control}
        name="isDefault"
        render={({ field, fieldState }) => (
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor={`${formId}-is-default`}>
                Default account
              </FieldLabel>
              <FieldDescription>
                Pre-selected on new transactions and imports.
              </FieldDescription>
            </FieldContent>
            <Switch
              checked={field.value ?? false}
              id={`${formId}-is-default`}
              onCheckedChange={field.onChange}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </FieldGroup>
  );
};
