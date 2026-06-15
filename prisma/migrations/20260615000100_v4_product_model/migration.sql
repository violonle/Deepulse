ALTER TYPE "UserPlan" ADD VALUE IF NOT EXISTS 'premium';
ALTER TYPE "UserEventType" ADD VALUE IF NOT EXISTS 'follow_add';
ALTER TYPE "UserEventType" ADD VALUE IF NOT EXISTS 'follow_remove';
ALTER TYPE "UserEventType" ADD VALUE IF NOT EXISTS 'analyst_query';

DO $$ BEGIN
  CREATE TYPE "FollowEntityType" AS ENUM ('company', 'topic', 'trend');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "TrendReportPeriod" AS ENUM ('daily', 'weekly', 'monthly');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "AlertType" AS ENUM ('major_event', 'momentum_change', 'report_ready');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "user_follows" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL,
  "entityType" "FollowEntityType" NOT NULL,
  "entityId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_follows_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "user_follows_userId_entityType_entityId_key" ON "user_follows"("userId", "entityType", "entityId");
CREATE INDEX IF NOT EXISTS "user_follows_userId_idx" ON "user_follows"("userId");
CREATE INDEX IF NOT EXISTS "user_follows_entityType_entityId_idx" ON "user_follows"("entityType", "entityId");

ALTER TABLE "user_follows"
  DROP CONSTRAINT IF EXISTS "user_follows_userId_fkey";

ALTER TABLE "user_follows"
  ADD CONSTRAINT "user_follows_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "trend_reports" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "trendId" UUID NOT NULL,
  "period" "TrendReportPeriod" NOT NULL,
  "summary" TEXT NOT NULL,
  "futureOutlook" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "trend_reports_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "trend_reports_trendId_idx" ON "trend_reports"("trendId");
CREATE INDEX IF NOT EXISTS "trend_reports_period_createdAt_idx" ON "trend_reports"("period", "createdAt" DESC);

ALTER TABLE "trend_reports"
  DROP CONSTRAINT IF EXISTS "trend_reports_trendId_fkey";

ALTER TABLE "trend_reports"
  ADD CONSTRAINT "trend_reports_trendId_fkey"
  FOREIGN KEY ("trendId") REFERENCES "trends"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "alert_rules" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL,
  "watchlistId" UUID NOT NULL,
  "alertType" "AlertType" NOT NULL,
  "enabled" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3),
  CONSTRAINT "alert_rules_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "alert_rules_userId_watchlistId_alertType_key" ON "alert_rules"("userId", "watchlistId", "alertType");
CREATE INDEX IF NOT EXISTS "alert_rules_userId_idx" ON "alert_rules"("userId");
CREATE INDEX IF NOT EXISTS "alert_rules_watchlistId_idx" ON "alert_rules"("watchlistId");

ALTER TABLE "alert_rules"
  DROP CONSTRAINT IF EXISTS "alert_rules_userId_fkey";

ALTER TABLE "alert_rules"
  ADD CONSTRAINT "alert_rules_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "alert_rules"
  DROP CONSTRAINT IF EXISTS "alert_rules_watchlistId_fkey";

ALTER TABLE "alert_rules"
  ADD CONSTRAINT "alert_rules_watchlistId_fkey"
  FOREIGN KEY ("watchlistId") REFERENCES "watchlists"("id") ON DELETE CASCADE ON UPDATE CASCADE;
