CREATE TABLE IF NOT EXISTS "alert_deliveries" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL,
  "alertRuleId" UUID NOT NULL,
  "signalId" UUID,
  "reportId" UUID,
  "channel" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "alert_deliveries_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "alert_deliveries_alertRuleId_signalId_channel_key"
  ON "alert_deliveries"("alertRuleId", "signalId", "channel");

CREATE UNIQUE INDEX IF NOT EXISTS "alert_deliveries_alertRuleId_reportId_channel_key"
  ON "alert_deliveries"("alertRuleId", "reportId", "channel");

CREATE INDEX IF NOT EXISTS "alert_deliveries_userId_idx"
  ON "alert_deliveries"("userId");

CREATE INDEX IF NOT EXISTS "alert_deliveries_alertRuleId_idx"
  ON "alert_deliveries"("alertRuleId");

CREATE INDEX IF NOT EXISTS "alert_deliveries_status_idx"
  ON "alert_deliveries"("status");

ALTER TABLE "alert_deliveries"
  DROP CONSTRAINT IF EXISTS "alert_deliveries_userId_fkey";

ALTER TABLE "alert_deliveries"
  ADD CONSTRAINT "alert_deliveries_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "alert_deliveries"
  DROP CONSTRAINT IF EXISTS "alert_deliveries_alertRuleId_fkey";

ALTER TABLE "alert_deliveries"
  ADD CONSTRAINT "alert_deliveries_alertRuleId_fkey"
  FOREIGN KEY ("alertRuleId") REFERENCES "alert_rules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "alert_deliveries"
  DROP CONSTRAINT IF EXISTS "alert_deliveries_signalId_fkey";

ALTER TABLE "alert_deliveries"
  ADD CONSTRAINT "alert_deliveries_signalId_fkey"
  FOREIGN KEY ("signalId") REFERENCES "signals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "alert_deliveries"
  DROP CONSTRAINT IF EXISTS "alert_deliveries_reportId_fkey";

ALTER TABLE "alert_deliveries"
  ADD CONSTRAINT "alert_deliveries_reportId_fkey"
  FOREIGN KEY ("reportId") REFERENCES "trend_reports"("id") ON DELETE CASCADE ON UPDATE CASCADE;
