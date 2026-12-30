-- PostgreSQL schema for K-Shark Master Price Sheet.
-- Recommended: use `npx prisma db push` so the schema stays in sync with Prisma.
-- This SQL is provided for manual database creation/review.

CREATE TABLE IF NOT EXISTS "MasterPrice" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "specification" TEXT NOT NULL,
  "unit" TEXT NOT NULL,
  "sellingPrice" DECIMAL(14,2),
  "gstPercent" DECIMAL(5,2) NOT NULL DEFAULT 18,
  "gstInclusive" BOOLEAN NOT NULL DEFAULT TRUE,
  "active" BOOLEAN NOT NULL DEFAULT TRUE,
  "onlineMrp" DECIMAL(14,2),
  "mrpType" TEXT NOT NULL DEFAULT 'Marketplace selling price',
  "seller" TEXT NOT NULL DEFAULT '',
  "sourceUrl" TEXT NOT NULL DEFAULT '',
  "verifiedDate" TIMESTAMP(3),
  "notes" TEXT NOT NULL DEFAULT '',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MasterPrice_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "MasterPrice_category_name_specification_key"
  ON "MasterPrice"("category", "name", "specification");
CREATE INDEX IF NOT EXISTS "MasterPrice_category_idx" ON "MasterPrice"("category");
CREATE INDEX IF NOT EXISTS "MasterPrice_active_idx" ON "MasterPrice"("active");
CREATE INDEX IF NOT EXISTS "MasterPrice_name_idx" ON "MasterPrice"("name");
CREATE INDEX IF NOT EXISTS "MasterPrice_updatedAt_idx" ON "MasterPrice"("updatedAt");

CREATE TABLE IF NOT EXISTS "MasterPriceHistory" (
  "id" TEXT NOT NULL,
  "masterPriceId" TEXT NOT NULL,
  "previousPrice" DECIMAL(14,2),
  "newPrice" DECIMAL(14,2),
  "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "note" TEXT NOT NULL DEFAULT '',
  CONSTRAINT "MasterPriceHistory_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "MasterPriceHistory_masterPriceId_fkey"
    FOREIGN KEY ("masterPriceId") REFERENCES "MasterPrice"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "MasterPriceHistory_masterPriceId_changedAt_idx"
  ON "MasterPriceHistory"("masterPriceId", "changedAt");
