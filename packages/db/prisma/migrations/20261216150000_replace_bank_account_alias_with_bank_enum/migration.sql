-- CreateEnum
CREATE TYPE "Bank" AS ENUM ('CGD', 'CA');

-- AddColumn (nullable until backfilled)
ALTER TABLE "BankAccount" ADD COLUMN "bank" "Bank";

-- Backfill from the free-text alias. Unknown aliases stay NULL on purpose, so
-- the SET NOT NULL below aborts the whole migration instead of guessing.
UPDATE "BankAccount"
SET "bank" = CASE upper(btrim("alias"))
  WHEN 'CGD' THEN 'CGD'::"Bank"
  WHEN 'CA' THEN 'CA'::"Bank"
END;

-- AlterTable
ALTER TABLE "BankAccount" ALTER COLUMN "bank" SET NOT NULL;
ALTER TABLE "BankAccount" DROP COLUMN "alias";
