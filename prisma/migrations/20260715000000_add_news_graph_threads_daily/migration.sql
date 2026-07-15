DO $$
BEGIN
  CREATE TYPE "EntityType" AS ENUM ('company', 'product', 'technology', 'person', 'event');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "entities" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "type" "EntityType" NOT NULL,
  "description" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3),
  CONSTRAINT "entities_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "entity_relations" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "fromEntityId" UUID NOT NULL,
  "toEntityId" UUID NOT NULL,
  "relationType" TEXT NOT NULL,
  "sourceArticleId" UUID,
  "confidence" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "entity_relations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "entity_mentions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "entityId" UUID NOT NULL,
  "articleId" UUID NOT NULL,
  "context" TEXT,
  "sentiment" DOUBLE PRECISION,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "entity_mentions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "news_threads" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "topic" TEXT NOT NULL,
  "summary" TEXT,
  "keywords" JSONB,
  "signalCount" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3),
  CONSTRAINT "news_threads_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "thread_signals" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "threadId" UUID NOT NULL,
  "signalId" UUID NOT NULL,
  "orderIndex" INTEGER NOT NULL DEFAULT 0,
  "relevance" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "thread_signals_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "daily_digests" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "date" TIMESTAMP(3) NOT NULL,
  "title" TEXT NOT NULL,
  "content" JSONB NOT NULL,
  "stats" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "daily_digests_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "entities_name_type_key" ON "entities"("name", "type");
CREATE INDEX IF NOT EXISTS "entities_type_idx" ON "entities"("type");
CREATE UNIQUE INDEX IF NOT EXISTS "entity_relations_fromEntityId_toEntityId_relationType_key" ON "entity_relations"("fromEntityId", "toEntityId", "relationType");
CREATE INDEX IF NOT EXISTS "entity_relations_fromEntityId_idx" ON "entity_relations"("fromEntityId");
CREATE INDEX IF NOT EXISTS "entity_relations_toEntityId_idx" ON "entity_relations"("toEntityId");
CREATE INDEX IF NOT EXISTS "entity_relations_sourceArticleId_idx" ON "entity_relations"("sourceArticleId");
CREATE UNIQUE INDEX IF NOT EXISTS "entity_mentions_entityId_articleId_key" ON "entity_mentions"("entityId", "articleId");
CREATE INDEX IF NOT EXISTS "entity_mentions_entityId_idx" ON "entity_mentions"("entityId");
CREATE INDEX IF NOT EXISTS "entity_mentions_articleId_idx" ON "entity_mentions"("articleId");
CREATE INDEX IF NOT EXISTS "news_threads_createdAt_idx" ON "news_threads"("createdAt" DESC);
CREATE UNIQUE INDEX IF NOT EXISTS "thread_signals_threadId_signalId_key" ON "thread_signals"("threadId", "signalId");
CREATE INDEX IF NOT EXISTS "thread_signals_threadId_idx" ON "thread_signals"("threadId");
CREATE INDEX IF NOT EXISTS "thread_signals_signalId_idx" ON "thread_signals"("signalId");
CREATE UNIQUE INDEX IF NOT EXISTS "daily_digests_date_key" ON "daily_digests"("date");
CREATE INDEX IF NOT EXISTS "daily_digests_date_idx" ON "daily_digests"("date" DESC);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'entity_relations_fromEntityId_fkey') THEN
    ALTER TABLE "entity_relations" ADD CONSTRAINT "entity_relations_fromEntityId_fkey" FOREIGN KEY ("fromEntityId") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'entity_relations_toEntityId_fkey') THEN
    ALTER TABLE "entity_relations" ADD CONSTRAINT "entity_relations_toEntityId_fkey" FOREIGN KEY ("toEntityId") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'entity_relations_sourceArticleId_fkey') THEN
    ALTER TABLE "entity_relations" ADD CONSTRAINT "entity_relations_sourceArticleId_fkey" FOREIGN KEY ("sourceArticleId") REFERENCES "articles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'entity_mentions_entityId_fkey') THEN
    ALTER TABLE "entity_mentions" ADD CONSTRAINT "entity_mentions_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'entity_mentions_articleId_fkey') THEN
    ALTER TABLE "entity_mentions" ADD CONSTRAINT "entity_mentions_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'thread_signals_threadId_fkey') THEN
    ALTER TABLE "thread_signals" ADD CONSTRAINT "thread_signals_threadId_fkey" FOREIGN KEY ("threadId") REFERENCES "news_threads"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'thread_signals_signalId_fkey') THEN
    ALTER TABLE "thread_signals" ADD CONSTRAINT "thread_signals_signalId_fkey" FOREIGN KEY ("signalId") REFERENCES "signals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
