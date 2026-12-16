"use server";

import { TransformCategories } from "@/actions/etl/TransformCategories";
import { TransformDescriptions } from "@/actions/etl/TransformDescriptions";
import type { Bank } from "@coin-guard/db";
import { ParseTransactionFile } from "@coin-guard/parser";

export const ParseTransaction = async (formValues: FormData) => {
  try {
    const file = formValues.get("file") as File;
    const bank = formValues.get("bank") as Bank;

    const processedData = await ParseTransactionFile(file, bank);

    // ***** ***** ***** ETL Process ***** ***** ***** //

    const enhancedTransactions_description =
      await TransformDescriptions(processedData);
    const enhancedTransactions_final = await TransformCategories(
      enhancedTransactions_description,
    );

    // ***** ***** ***** ETL Process ***** ***** ***** //

    return enhancedTransactions_final;
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole: error logging
    console.error("Failed to process file:", error);
    throw error instanceof Error ? error : new Error("Failed to process file!");
  }
};
