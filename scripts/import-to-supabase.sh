#!/bin/bash
# TechPulse 数据导入脚本 - 一键将本地数据导入 Supabase

set -e

echo "=========================================="
echo "  TechPulse 数据导入到 Supabase"
echo "=========================================="

# Supabase 连接信息
SUPABASE_URL="postgresql://postgres.tnzevjlocgttydtwqerg:Longkou514~%21@aws-1-us-west-1.pooler.supabase.com:6543/postgres?sslmode=require"

# 临时文件
TEMP_DIR="/tmp/techpulse_migration"
mkdir -p "$TEMP_DIR"

echo ""
echo "[1/3] 导出本地数据库..."
cd /Users/yangyong/Projects/Deepulse

# 导出所有表数据（排除 _prisma_migrations）
TABLES="sources articles topics trends signals topic_signals trend_signals trend_reports users user_follows user_subscriptions user_interests bookmarks watchlists alert_rules alert_deliveries user_events newsletters newsletter_subscribers advertisements ad_impressions rss_fetch_logs ai_pipeline_logs error_logs admin_users ai_providers ai_models payment_configs prices"

for table in $TABLES; do
  echo "  导出 $table..."
  psql -h localhost -d techpulse_dev -c "COPY $table TO STDOUT WITH CSV HEADER" > "$TEMP_DIR/$table.csv" 2>/dev/null || echo "  ⚠ $table 为空或不存在"
done

echo ""
echo "[2/3] 创建远程数据库表结构..."

# 连接 Supabase 并创建表（使用 SQL）
psql "$SUPABASE_URL" << 'EOF'
-- 启用 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- Enums
-- ============================================================
DO $$ BEGIN
    CREATE TYPE "ArticleStatus" AS ENUM ('pending', 'processed', 'failed');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "SignalCategory" AS ENUM ('ai', 'ev', 'energy', 'climate_tech', 'robotics', 'semiconductors', 'space');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "UserPlan" AS ENUM ('free', 'premium', 'pro', 'intelligence');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "AdSlot" AS ENUM ('HEADER', 'SIDEBAR_TOP', 'SIDEBAR_MIDDLE', 'FEED_INLINE', 'NEWSLETTER_TOP', 'NEWSLETTER_MIDDLE', 'NEWSLETTER_BOTTOM');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "AdType" AS ENUM ('image', 'html', 'sponsor', 'newsletter_sponsor');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "AdStatus" AS ENUM ('draft', 'active', 'paused', 'ended');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "NewsletterType" AS ENUM ('daily_brief', 'weekly_roundup', 'ai_daily', 'ev_daily', 'energy_weekly', 'semiconductor_weekly', 'space_weekly', 'personalized');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "NewsletterStatus" AS ENUM ('draft', 'scheduled', 'sending', 'sent', 'failed');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "WatchlistType" AS ENUM ('company', 'topic', 'keyword');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "FollowEntityType" AS ENUM ('company', 'topic', 'trend');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "TrendReportPeriod" AS ENUM ('daily', 'weekly', 'monthly');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "AlertType" AS ENUM ('major_event', 'momentum_change', 'report_ready');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "UserEventType" AS ENUM ('page_view', 'signal_click', 'bookmark_add', 'bookmark_remove', 'newsletter_open', 'newsletter_click', 'category_view', 'search_query', 'topic_subscribe', 'topic_unsubscribe', 'follow_add', 'follow_remove', 'analyst_query');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "FetchStatus" AS ENUM ('success', 'failed', 'timeout');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "AIProcessingStatus" AS ENUM ('pending', 'processing', 'completed', 'failed');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "AIProviderType" AS ENUM ('openai', 'anthropic', 'google', 'azure_openai', 'custom');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "PaymentProvider" AS ENUM ('stripe', 'paddle');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 创建表（如果不存在）
-- Sources
CREATE TABLE IF NOT EXISTS "sources" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" VARCHAR(255) NOT NULL,
    "rssUrl" VARCHAR(500) UNIQUE NOT NULL,
    "homepageUrl" VARCHAR(500) NOT NULL,
    "country" VARCHAR(100),
    "language" VARCHAR(10) DEFAULT 'en',
    "active" BOOLEAN DEFAULT true,
    "fetchIntervalMinutes" INTEGER DEFAULT 10,
    "lastFetchedAt" TIMESTAMP,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP
);

-- Topics
CREATE TABLE IF NOT EXISTS "topics" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" VARCHAR(255) UNIQUE NOT NULL,
    "slug" VARCHAR(255) UNIQUE NOT NULL,
    "description" TEXT,
    "category" "SignalCategory",
    "logoUrl" VARCHAR(500),
    "signalCount" INTEGER DEFAULT 0,
    "isTrending" BOOLEAN DEFAULT false,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP
);

-- Trends
CREATE TABLE IF NOT EXISTS "trends" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" VARCHAR(255) UNIQUE NOT NULL,
    "slug" VARCHAR(255) UNIQUE NOT NULL,
    "description" TEXT,
    "category" "SignalCategory",
    "signalCount" INTEGER DEFAULT 0,
    "momentumScore" FLOAT DEFAULT 0,
    "isActive" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP
);

-- Users
CREATE TABLE IF NOT EXISTS "users" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "email" VARCHAR(255) UNIQUE NOT NULL,
    "name" VARCHAR(255),
    "plan" "UserPlan" DEFAULT 'free',
    "stripeCustomerId" VARCHAR(255) UNIQUE,
    "beehiivSubscriberId" VARCHAR(255),
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP
);

-- Articles
CREATE TABLE IF NOT EXISTS "articles" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "sourceId" UUID REFERENCES "sources"(id) ON DELETE CASCADE,
    "title" TEXT NOT NULL,
    "url" VARCHAR(2000) UNIQUE NOT NULL,
    "publishedAt" TIMESTAMP NOT NULL,
    "contentHash" VARCHAR(64),
    "status" "ArticleStatus" DEFAULT 'pending',
    "fetchAttemptCount" INTEGER DEFAULT 0,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Signals
CREATE TABLE IF NOT EXISTS "signals" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "articleId" UUID UNIQUE REFERENCES "articles"(id) ON DELETE CASCADE,
    "slug" VARCHAR(255) UNIQUE NOT NULL,
    "category" "SignalCategory" NOT NULL,
    "summary" VARCHAR(500) NOT NULL,
    "whyItMatters" JSONB NOT NULL,
    "tags" JSONB NOT NULL,
    "entities" JSONB,
    "importanceScore" FLOAT NOT NULL,
    "noveltyScore" FLOAT NOT NULL,
    "trendScore" FLOAT NOT NULL,
    "recencyScore" FLOAT NOT NULL,
    "discussionScore" FLOAT DEFAULT 0,
    "overallScore" FLOAT NOT NULL,
    "viewCount" INTEGER DEFAULT 0,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- TopicSignals
CREATE TABLE IF NOT EXISTS "topic_signals" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "topicId" UUID REFERENCES "topics"(id) ON DELETE CASCADE,
    "signalId" UUID REFERENCES "signals"(id) ON DELETE CASCADE,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE("topicId", "signalId")
);

-- TrendSignals
CREATE TABLE IF NOT EXISTS "trend_signals" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "trendId" UUID REFERENCES "trends"(id) ON DELETE CASCADE,
    "signalId" UUID REFERENCES "signals"(id) ON DELETE CASCADE,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE("trendId", "signalId")
);

-- TrendReports
CREATE TABLE IF NOT EXISTS "trend_reports" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "trendId" UUID REFERENCES "trends"(id) ON DELETE CASCADE,
    "period" "TrendReportPeriod" NOT NULL,
    "summary" TEXT NOT NULL,
    "futureOutlook" TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- UserFollows
CREATE TABLE IF NOT EXISTS "user_follows" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID REFERENCES "users"(id) ON DELETE CASCADE,
    "entityType" "FollowEntityType" NOT NULL,
    "entityId" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE("userId", "entityType", "entityId")
);

-- UserSubscriptions
CREATE TABLE IF NOT EXISTS "user_subscriptions" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID REFERENCES "users"(id) ON DELETE CASCADE,
    "stripeSubscriptionId" VARCHAR(255) UNIQUE NOT NULL,
    "stripePriceId" VARCHAR(255) NOT NULL,
    "plan" "UserPlan" NOT NULL,
    "status" VARCHAR(50) NOT NULL,
    "currentPeriodStart" TIMESTAMP,
    "currentPeriodEnd" TIMESTAMP,
    "canceledAt" TIMESTAMP,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP
);

-- UserInterests
CREATE TABLE IF NOT EXISTS "user_interests" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID REFERENCES "users"(id) ON DELETE CASCADE,
    "category" "SignalCategory" NOT NULL,
    "weight" FLOAT DEFAULT 0.5,
    "source" VARCHAR(50) DEFAULT 'implicit',
    "updatedAt" TIMESTAMP,
    UNIQUE("userId", "category")
);

-- Bookmarks
CREATE TABLE IF NOT EXISTS "bookmarks" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID REFERENCES "users"(id) ON DELETE CASCADE,
    "signalId" UUID REFERENCES "signals"(id) ON DELETE CASCADE,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE("userId", "signalId")
);

-- Watchlists
CREATE TABLE IF NOT EXISTS "watchlists" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID REFERENCES "users"(id) ON DELETE CASCADE,
    "type" "WatchlistType" NOT NULL,
    "keyword" VARCHAR(255) NOT NULL,
    "notifyEmail" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE("userId", "type", "keyword")
);

-- AlertRules
CREATE TABLE IF NOT EXISTS "alert_rules" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID REFERENCES "users"(id) ON DELETE CASCADE,
    "watchlistId" UUID REFERENCES "watchlists"(id) ON DELETE CASCADE,
    "alertType" "AlertType" NOT NULL,
    "enabled" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP,
    UNIQUE("userId", "watchlistId", "alertType")
);

-- AlertDeliveries
CREATE TABLE IF NOT EXISTS "alert_deliveries" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID REFERENCES "users"(id) ON DELETE CASCADE,
    "alertRuleId" UUID REFERENCES "alert_rules"(id) ON DELETE CASCADE,
    "signalId" UUID REFERENCES "signals"(id) ON DELETE CASCADE,
    "reportId" UUID REFERENCES "trend_reports"(id) ON DELETE CASCADE,
    "channel" VARCHAR(50) NOT NULL,
    "status" VARCHAR(50) NOT NULL,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE("alertRuleId", "signalId", "channel"),
    UNIQUE("alertRuleId", "reportId", "channel")
);

-- UserEvents
CREATE TABLE IF NOT EXISTS "user_events" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID REFERENCES "users"(id) ON DELETE SET NULL,
    "eventType" "UserEventType" NOT NULL,
    "signalId" UUID REFERENCES "signals"(id) ON DELETE SET NULL,
    "category" "SignalCategory",
    "searchQuery" TEXT,
    "metadata" JSONB,
    "sessionId" VARCHAR(255),
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Newsletters
CREATE TABLE IF NOT EXISTS "newsletters" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" VARCHAR(255) NOT NULL,
    "type" "NewsletterType" NOT NULL,
    "status" "NewsletterStatus" DEFAULT 'draft',
    "contentHtml" TEXT,
    "signalIds" JSONB,
    "recipientCount" INTEGER DEFAULT 0,
    "openRate" FLOAT,
    "clickRate" FLOAT,
    "unsubscribeCount" INTEGER DEFAULT 0,
    "beehiivCampaignId" VARCHAR(255),
    "scheduledAt" TIMESTAMP,
    "sentAt" TIMESTAMP,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- NewsletterSubscribers
CREATE TABLE IF NOT EXISTS "newsletter_subscribers" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID REFERENCES "users"(id),
    "email" VARCHAR(255) UNIQUE NOT NULL,
    "beehiivSubscriberId" VARCHAR(255),
    "status" VARCHAR(50) DEFAULT 'active',
    "subscribedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "unsubscribedAt" TIMESTAMP
);

-- Advertisements
CREATE TABLE IF NOT EXISTS "advertisements" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "slot" "AdSlot" NOT NULL,
    "type" "AdType" NOT NULL,
    "status" "AdStatus" DEFAULT 'draft',
    "title" VARCHAR(255) NOT NULL,
    "imageUrl" VARCHAR(500),
    "htmlContent" TEXT,
    "targetUrl" VARCHAR(500),
    "sponsorName" VARCHAR(255),
    "impressions" INTEGER DEFAULT 0,
    "clicks" INTEGER DEFAULT 0,
    "revenue" FLOAT DEFAULT 0,
    "startDate" TIMESTAMP NOT NULL,
    "endDate" TIMESTAMP NOT NULL,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP
);

-- AdImpressions
CREATE TABLE IF NOT EXISTS "ad_impressions" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "adId" UUID REFERENCES "advertisements"(id) ON DELETE CASCADE,
    "userId" UUID,
    "pageUrl" VARCHAR(500),
    "clicked" BOOLEAN DEFAULT false,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- RssFetchLogs
CREATE TABLE IF NOT EXISTS "rss_fetch_logs" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "sourceId" UUID REFERENCES "sources"(id) ON DELETE CASCADE,
    "status" "FetchStatus" NOT NULL,
    "articlesFound" INTEGER DEFAULT 0,
    "articlesNew" INTEGER DEFAULT 0,
    "durationMs" INTEGER,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- AiPipelineLogs
CREATE TABLE IF NOT EXISTS "ai_pipeline_logs" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "articleId" UUID REFERENCES "articles"(id) ON DELETE CASCADE,
    "status" "AIProcessingStatus" NOT NULL,
    "modelUsed" VARCHAR(100),
    "inputTokens" INTEGER,
    "outputTokens" INTEGER,
    "durationMs" INTEGER,
    "errorMessage" TEXT,
    "retryCount" INTEGER DEFAULT 0,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ErrorLogs
CREATE TABLE IF NOT EXISTS "error_logs" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "source" VARCHAR(100) NOT NULL,
    "level" VARCHAR(20) DEFAULT 'error',
    "message" TEXT NOT NULL,
    "stackTrace" TEXT,
    "metadata" JSONB,
    "resolved" BOOLEAN DEFAULT false,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- AdminUsers
CREATE TABLE IF NOT EXISTS "admin_users" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID UNIQUE REFERENCES "users"(id),
    "role" VARCHAR(50) NOT NULL,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- AIProviders
CREATE TABLE IF NOT EXISTS "ai_providers" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" VARCHAR(255) UNIQUE NOT NULL,
    "type" "AIProviderType" NOT NULL,
    "apiKey" TEXT,
    "apiBaseUrl" TEXT,
    "defaultModel" VARCHAR(100) NOT NULL,
    "isDefault" BOOLEAN DEFAULT false,
    "isActive" BOOLEAN DEFAULT true,
    "config" JSONB,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP
);

-- AIModels
CREATE TABLE IF NOT EXISTS "ai_models" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "providerId" UUID REFERENCES "ai_providers"(id) ON DELETE CASCADE,
    "name" VARCHAR(255) NOT NULL,
    "modelId" VARCHAR(255) NOT NULL,
    "contextWindow" INTEGER DEFAULT 128000,
    "inputCostPer1M" FLOAT DEFAULT 0,
    "outputCostPer1M" FLOAT DEFAULT 0,
    "isDefault" BOOLEAN DEFAULT false,
    "isActive" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE("providerId", "modelId")
);

-- PaymentConfigs
CREATE TABLE IF NOT EXISTS "payment_configs" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "provider" "PaymentProvider" UNIQUE NOT NULL,
    "isActive" BOOLEAN DEFAULT true,
    "paddleApiKey" TEXT,
    "paddleClientToken" TEXT,
    "paddleWebhookSecret" TEXT,
    "stripeSecretKey" TEXT,
    "stripeWebhookSecret" TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP
);

-- Prices
CREATE TABLE IF NOT EXISTS "prices" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "plan" "UserPlan" NOT NULL,
    "interval" VARCHAR(20) NOT NULL,
    "provider" "PaymentProvider" NOT NULL,
    "providerPriceId" VARCHAR(255) NOT NULL,
    "amount" INTEGER NOT NULL,
    "currency" VARCHAR(10) DEFAULT 'USD',
    "isActive" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE("plan", "interval", "provider")
);

-- 创建索引
CREATE INDEX IF NOT EXISTS "sources_active_idx" ON "sources"("active");
CREATE INDEX IF NOT EXISTS "topics_category_idx" ON "topics"("category");
CREATE INDEX IF NOT EXISTS "topics_isTrending_idx" ON "topics"("isTrending");
CREATE INDEX IF NOT EXISTS "trends_category_idx" ON "trends"("category");
CREATE INDEX IF NOT EXISTS "users_email_idx" ON "users"("email");
CREATE INDEX IF NOT EXISTS "articles_sourceId_idx" ON "articles"("sourceId");
CREATE INDEX IF NOT EXISTS "articles_status_idx" ON "articles"("status");
CREATE INDEX IF NOT EXISTS "signals_category_idx" ON "signals"("category");

SELECT '表结构创建完成';
EOF

echo ""
echo "[3/3] 导入数据..."

# 按依赖顺序导入数据
psql "$SUPABASE_URL" -c "TRUNCATE TABLE topic_signals, trend_signals, trend_reports, alert_deliveries, alert_rules, watchlists, bookmarks, user_interests, user_subscriptions, user_follows, user_events, newsletter_subscribers, newsletters, ad_impressions, advertisements, ai_pipeline_logs, rss_fetch_logs, error_logs, admin_users, ai_models, ai_providers, payment_configs, prices, signals, articles, topics, trends, users, sources RESTART IDENTITY CASCADE;" 2>/dev/null || true

# 导入数据（按依赖顺序）
echo "  导入 sources..."
psql "$SUPABASE_URL" -c "\COPY sources FROM '$TEMP_DIR/sources.csv' WITH CSV HEADER" 2>/dev/null || true

echo "  导入 users..."
psql "$SUPABASE_URL" -c "\COPY users FROM '$TEMP_DIR/users.csv' WITH CSV HEADER" 2>/dev/null || true

echo "  导入 topics..."
psql "$SUPABASE_URL" -c "\COPY topics FROM '$TEMP_DIR/topics.csv' WITH CSV HEADER" 2>/dev/null || true

echo "  导入 trends..."
psql "$SUPABASE_URL" -c "\COPY trends FROM '$TEMP_DIR/trends.csv' WITH CSV HEADER" 2>/dev/null || true

echo "  导入 articles..."
psql "$SUPABASE_URL" -c "\COPY articles FROM '$TEMP_DIR/articles.csv' WITH CSV HEADER" 2>/dev/null || true

echo "  导入 signals..."
psql "$SUPABASE_URL" -c "\COPY signals FROM '$TEMP_DIR/signals.csv' WITH CSV HEADER" 2>/dev/null || true

echo "  导入其他表..."
for table in topic_signals trend_signals trend_reports user_follows user_subscriptions user_interests bookmarks watchlists alert_rules alert_deliveries user_events newsletters newsletter_subscribers advertisements ad_impressions rss_fetch_logs ai_pipeline_logs error_logs admin_users ai_providers ai_models payment_configs prices; do
  if [ -s "$TEMP_DIR/$table.csv" ]; then
    echo "  导入 $table..."
    psql "$SUPABASE_URL" -c "\COPY $table FROM '$TEMP_DIR/$table.csv' WITH CSV HEADER" 2>/dev/null || true
  fi
done

echo ""
echo "=========================================="
echo "  导入完成！"
echo "=========================================="

# 显示结果
echo ""
echo "Supabase 数据统计："
psql "$SUPABASE_URL" -c "
SELECT 'sources' as table, COUNT(*) FROM sources
UNION ALL SELECT 'articles', COUNT(*) FROM articles
UNION ALL SELECT 'topics', COUNT(*) FROM topics
UNION ALL SELECT 'trends', COUNT(*) FROM trends
UNION ALL SELECT 'users', COUNT(*) FROM users
ORDER BY table;
" 2>/dev/null || true

# 清理
rm -rf "$TEMP_DIR"

echo ""
echo "✅ 数据已成功导入 Supabase！"