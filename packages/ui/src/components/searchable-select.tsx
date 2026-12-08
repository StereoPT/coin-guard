"use client";

import { Check, ChevronsUpDown } from "lucide-react";

import type { ReactNode } from "react";
import { useState } from "react";
import { cn } from "../lib/utils";
import { Button } from "./button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "./command";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface SelectOption {
  value: string;
  label: string;
  content?: ReactNode;
}

type SearchableSelectProps = {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  options: SelectOption[];
  placeholder: string;
  searchPlaceholder: string;
  emptyPlaceholder: string;
  disabled?: boolean;
  /** Accessible name for the trigger; the current value is appended. */
  ariaLabel?: string;
  align?: "start" | "center" | "end";
};

export function SearchableSelect({
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder,
  emptyPlaceholder,
  disabled = false,
  ariaLabel,
  align = "center",
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);

  const selectedOption = options.find((option) => option.value === value);

  const handleSelect = (selectedValue: string) => {
    if (value === selectedValue) {
      onChange("");
    } else {
      onChange(selectedValue);
      setOpen(false);
    }
  };

  return (
    <Popover modal onOpenChange={setOpen} open={open}>
      <PopoverTrigger render={
        <Button
          aria-label={
            ariaLabel
              ? `${ariaLabel}: ${selectedOption?.label ?? placeholder}`
              : undefined
          }
          className={cn(
            "w-full justify-between truncate",
            !value && "text-muted-foreground",
          )}
          disabled={disabled}
          variant="outline"
        />
      }>
        {selectedOption
          ? (selectedOption.content ?? selectedOption.label)
          : placeholder}
        <ChevronsUpDown className="opacity-50" />
      </PopoverTrigger>
      <PopoverContent align={align} className="w-57.5 p-0">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyPlaceholder}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  onSelect={() => handleSelect(option.value)}
                  value={option.label}
                >
                  {option.content ?? option.label}
                  <Check
                    className={cn(
                      "ml-auto",
                      value === option.value ? "opacity-100" : "opacity-0",
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
