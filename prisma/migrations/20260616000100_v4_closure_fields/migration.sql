ALTER TYPE "WatchlistType" ADD VALUE IF NOT EXISTS 'trend';

ALTER TYPE "TrendReportPeriod" ADD VALUE IF NOT EXISTS 'seven_days';
ALTER TYPE "TrendReportPeriod" ADD VALUE IF NOT EXISTS 'thirty_days';
ALTER TYPE "TrendReportPeriod" ADD VALUE IF NOT EXISTS 'ninety_days';
ALTER TYPE "TrendReportPeriod" ADD VALUE IF NOT EXISTS 'one_eighty_days';

ALTER TYPE "AlertType" ADD VALUE IF NOT EXISTS 'trend_spike';
ALTER TYPE "AlertType" ADD VALUE IF NOT EXISTS 'funding';
ALTER TYPE "AlertType" ADD VALUE IF NOT EXISTS 'partnership';
ALTER TYPE "AlertType" ADD VALUE IF NOT EXISTS 'product_launch';
ALTER TYPE "AlertType" ADD VALUE IF NOT EXISTS 'regulation';
ALTER TYPE "AlertType" ADD VALUE IF NOT EXISTS 'acquisition';

ALTER TABLE "trend_reports"
  ADD COLUMN IF NOT EXISTS "keyEvents" JSONB,
  ADD COLUMN IF NOT EXISTS "keyCompanies" JSONB,
  ADD COLUMN IF NOT EXISTS "trendScore" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "alert_deliveries"
  ADD COLUMN IF NOT EXISTS "sentAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "errorMessage" TEXT;

CREATE TABLE IF NOT EXISTS "analyst_queries" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "query" TEXT NOT NULL,
  "answer" TEXT NOT NULL,
  "citations" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "analyst_queries_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "trend_reports_generatedAt_idx" ON "trend_reports"("generatedAt" DESC);
CREATE INDEX IF NOT EXISTS "analyst_queries_userId_idx" ON "analyst_queries"("userId");
CREATE INDEX IF NOT EXISTS "analyst_queries_createdAt_idx" ON "analyst_queries"("createdAt" DESC);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE constraint_name = 'analyst_queries_userId_fkey'
      AND table_name = 'analyst_queries'
  ) THEN
    ALTER TABLE "analyst_queries"
      ADD CONSTRAINT "analyst_queries_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
