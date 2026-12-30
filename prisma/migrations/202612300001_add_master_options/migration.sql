-- Add selectable specification/brand choices to each of the 13 master price records.
ALTER TABLE "MasterPrice" ADD COLUMN "options" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
