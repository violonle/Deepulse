DO $$ BEGIN
  CREATE TYPE "SignalStatus" AS ENUM ('draft', 'pending_review', 'published', 'archived');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

ALTER TABLE "signals" ADD COLUMN IF NOT EXISTS "status" "SignalStatus";
ALTER TABLE "signals" ADD COLUMN IF NOT EXISTS "reviewedAt" TIMESTAMP(3);
ALTER TABLE "signals" ADD COLUMN IF NOT EXISTS "reviewedBy" TEXT;

UPDATE "signals" SET "status" = 'published' WHERE "status" IS NULL;

ALTER TABLE "signals" ALTER COLUMN "status" SET DEFAULT 'draft';
ALTER TABLE "signals" ALTER COLUMN "status" SET NOT NULL;

CREATE INDEX IF NOT EXISTS "signals_status_idx" ON "signals"("status");
