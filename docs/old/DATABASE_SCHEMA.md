# TechPulse Database Schema

> Version: 1.0  
> ORM: Prisma  
> Database: PostgreSQL (Neon)

---

## Enums

```prisma
enum ArticleStatus {
  pending
  processed
  failed
}

enum SignalCategory {
  ai
  ev
  energy
  climate_tech
  robotics
  semiconductors
  space
}

enum UserPlan {
  free
  pro
  intelligence
}

enum AdSlot {
  HEADER
  SIDEBAR_TOP
  SIDEBAR_MIDDLE
  FEED_INLINE
  NEWSLETTER_TOP
  NEWSLETTER_MIDDLE
  NEWSLETTER_BOTTOM
}

enum AdType {
  image
  html
  sponsor
  newsletter_sponsor
}

enum AdStatus {
  draft
  active
  paused
  ended
}

enum NewsletterType {
  daily_brief
  weekly_roundup
  ai_daily
  ev_daily
  energy_weekly
  semiconductor_weekly
  space_weekly
  personalized
}

enum NewsletterStatus {
  draft
  scheduled
  sending
  sent
  failed
}

enum WatchlistType {
  company
  topic
  keyword
}

enum UserEventType {
  page_view
  signal_click
  bookmark_add
  bookmark_remove
  newsletter_open
  newsletter_click
  category_view
  search_query
  topic_subscribe
  topic_unsubscribe
}

enum FetchStatus {
  success
  failed
  timeout
}

enum AIProcessingStatus {
  pending
  processing
  completed
  failed
}
```

---

## Models

### sources — 新闻来源

```prisma
model Source {
  id                    String   @id @default(uuid()) @db.Uuid
  name                  String
  rssUrl                String   @unique
  homepageUrl           String
  country               String?
  language              String   @default("en")
  active                Boolean  @default(true)
  fetchIntervalMinutes  Int      @default(10)
  lastFetchedAt         DateTime?
  createdAt             DateTime @default(now())
  updatedAt             DateTime?

  articles              Article[]
  rssFetchLogs          RssFetchLog[]

  @@index([active])
  @@map("sources")
}
```

---

### articles — 原始文章元数据

```prisma
model Article {
  id                String        @id @default(uuid()) @db.Uuid
  sourceId          String        @db.Uuid
  title             String
  url               String        @unique
  publishedAt       DateTime
  contentHash       String?
  status            ArticleStatus @default(pending)
  fetchAttemptCount Int           @default(0)
  errorMessage      String?
  createdAt         DateTime      @default(now())

  source            Source        @relation(fields: [sourceId], references: [id], onDelete: Cascade)
  signal            Signal?
  aiPipelineLogs    AiPipelineLog[]

  @@index([sourceId])
  @@index([status])
  @@index([contentHash])
  @@index([publishedAt(sort: Desc)])
  @@map("articles")
}
```

---

### signals — AI 生成信号层

```prisma
model Signal {
  id               String          @id @default(uuid()) @db.Uuid
  articleId        String          @unique @db.Uuid
  slug             String          @unique
  category         SignalCategory
  summary          String          @db.VarChar(500)
  whyItMatters     Json
  tags             Json
  entities         Json?
  importanceScore  Float
  noveltyScore     Float
  trendScore       Float
  recencyScore     Float
  discussionScore  Float           @default(0)
  overallScore     Float
  viewCount        Int             @default(0)
  createdAt        DateTime        @default(now())

  article          Article         @relation(fields: [articleId], references: [id], onDelete: Cascade)
  bookmarks        Bookmark[]
  userEvents       UserEvent[]
  topicSignals     TopicSignal[]
  trendSignals     TrendSignal[]

  @@index([overallScore(sort: Desc)])
  @@index([category, overallScore(sort: Desc)])
  @@index([createdAt(sort: Desc)])
  @@map("signals")
}
```

**`why_it_matters` JSON 结构：**
```json
{
  "points": [
    "可能降低电池成本",
    "提升欧洲供应链稳定性",
    "增强市场竞争力"
  ]
}
```

**`entities` JSON 结构：**
```json
{
  "companies": ["Tesla", "Panasonic"],
  "people": ["Elon Musk"],
  "technologies": ["Battery", "LFP"],
  "countries": ["US", "EU"]
}
```

**`tags` JSON 结构：**
```json
["Tesla", "Battery", "Supply Chain", "Europe"]
```

---

### topics — 主题实体

```prisma
model Topic {
  id           String          @id @default(uuid()) @db.Uuid
  name         String          @unique
  slug         String          @unique
  description  String?
  category     SignalCategory?
  logoUrl      String?
  signalCount  Int             @default(0)
  isTrending   Boolean         @default(false)
  createdAt    DateTime        @default(now())
  updatedAt    DateTime?

  topicSignals TopicSignal[]

  @@index([category])
  @@index([isTrending])
  @@index([signalCount(sort: Desc)])
  @@map("topics")
}
```

---

### topic_signals — 主题-Signal 映射

```prisma
model TopicSignal {
  id        String   @id @default(uuid()) @db.Uuid
  topicId   String   @db.Uuid
  signalId  String   @db.Uuid
  createdAt DateTime @default(now())

  topic     Topic    @relation(fields: [topicId], references: [id], onDelete: Cascade)
  signal    Signal   @relation(fields: [signalId], references: [id], onDelete: Cascade)

  @@unique([topicId, signalId])
  @@index([topicId])
  @@index([signalId])
  @@map("topic_signals")
}
```

---

### trends — 趋势实体

```prisma
model Trend {
  id             String   @id @default(uuid()) @db.Uuid
  name           String   @unique
  slug           String   @unique
  description    String?
  category       SignalCategory?
  signalCount    Int      @default(0)
  momentumScore  Float    @default(0)
  isActive       Boolean  @default(true)
  createdAt      DateTime @default(now())
  updatedAt      DateTime?

  trendSignals   TrendSignal[]

  @@index([category])
  @@index([momentumScore(sort: Desc)])
  @@index([isActive])
  @@map("trends")
}
```

---

### trend_signals — 趋势-Signal 映射

```prisma
model TrendSignal {
  id        String   @id @default(uuid()) @db.Uuid
  trendId   String   @db.Uuid
  signalId  String   @db.Uuid
  createdAt DateTime @default(now())

  trend     Trend    @relation(fields: [trendId], references: [id], onDelete: Cascade)
  signal    Signal   @relation(fields: [signalId], references: [id], onDelete: Cascade)

  @@unique([trendId, signalId])
  @@index([trendId])
  @@index([signalId])
  @@map("trend_signals")
}
```

---

### users — 用户表

```prisma
model User {
  id                    String              @id @default(uuid()) @db.Uuid
  email                 String              @unique
  name                  String?
  plan                  UserPlan            @default(free)
  stripeCustomerId      String?             @unique
  beehiivSubscriberId   String?
  createdAt             DateTime            @default(now())
  updatedAt             DateTime?

  subscriptions         UserSubscription[]
  interests             UserInterest[]
  bookmarks             Bookmark[]
  watchlists            Watchlist[]
  userEvents            UserEvent[]
  adminUser             AdminUser?
  newsletterSubscribers NewsletterSubscriber[]

  @@index([email])
  @@index([stripeCustomerId])
  @@map("users")
}
```

---

### user_subscriptions — 用户订阅记录

```prisma
model UserSubscription {
  id                    String    @id @default(uuid()) @db.Uuid
  userId                String    @db.Uuid
  stripeSubscriptionId  String    @unique
  stripePriceId         String
  plan                  UserPlan
  status                String
  currentPeriodStart    DateTime?
  currentPeriodEnd      DateTime?
  canceledAt            DateTime?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime?

  user                  User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([stripeSubscriptionId])
  @@index([status])
  @@map("user_subscriptions")
}
```

---

### user_interests — 用户兴趣向量

```prisma
model UserInterest {
  id        String          @id @default(uuid()) @db.Uuid
  userId    String          @db.Uuid
  category  SignalCategory
  weight    Float           @default(0.5)
  source    String          @default("implicit")
  updatedAt DateTime?

  user      User            @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, category])
  @@index([userId])
  @@map("user_interests")
}
```

---

### bookmarks — 收藏

```prisma
model Bookmark {
  id        String   @id @default(uuid()) @db.Uuid
  userId    String   @db.Uuid
  signalId  String   @db.Uuid
  createdAt DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  signal    Signal   @relation(fields: [signalId], references: [id], onDelete: Cascade)

  @@unique([userId, signalId])
  @@index([userId])
  @@index([signalId])
  @@map("bookmarks")
}
```

---

### watchlists — 监控列表

```prisma
model Watchlist {
  id          String        @id @default(uuid()) @db.Uuid
  userId      String        @db.Uuid
  type        WatchlistType
  keyword     String
  notifyEmail Boolean       @default(true)
  createdAt   DateTime      @default(now())

  user        User          @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, type, keyword])
  @@index([userId])
  @@index([keyword])
  @@map("watchlists")
}
```

---

### user_events — 用户行为追踪

```prisma
model UserEvent {
  id          String          @id @default(uuid()) @db.Uuid
  userId      String?         @db.Uuid
  eventType   UserEventType
  signalId    String?         @db.Uuid
  category    SignalCategory?
  searchQuery String?
  metadata    Json?
  sessionId   String?
  createdAt   DateTime        @default(now())

  user        User?           @relation(fields: [userId], references: [id], onDelete: SetNull)
  signal      Signal?         @relation(fields: [signalId], references: [id], onDelete: SetNull)

  @@index([userId])
  @@index([userId, eventType])
  @@index([createdAt])
  @@index([signalId])
  @@map("user_events")
}
```

---

### newsletters — 通讯记录

```prisma
model Newsletter {
  id                  String           @id @default(uuid()) @db.Uuid
  name                String
  type                NewsletterType
  status              NewsletterStatus @default(draft)
  contentHtml         String?
  signalIds           Json?
  recipientCount      Int              @default(0)
  openRate            Float?
  clickRate           Float?
  unsubscribeCount    Int              @default(0)
  beehiivCampaignId   String?
  scheduledAt         DateTime?
  sentAt              DateTime?
  createdAt           DateTime         @default(now())

  @@index([type, status])
  @@index([sentAt(sort: Desc)])
  @@map("newsletters")
}
```

---

### newsletter_subscribers — 通讯订阅者

```prisma
model NewsletterSubscriber {
  id                    String    @id @default(uuid()) @db.Uuid
  userId                String?   @db.Uuid
  email                 String    @unique
  beehiivSubscriberId   String?
  status                String    @default("active")
  subscribedAt          DateTime  @default(now())
  unsubscribedAt        DateTime?

  user                  User?     @relation(fields: [userId], references: [id])

  @@index([email])
  @@index([status])
  @@map("newsletter_subscribers")
}
```

---

### advertisements — 广告

```prisma
model Advertisement {
  id            String   @id @default(uuid()) @db.Uuid
  slot          AdSlot
  type          AdType
  status        AdStatus @default(draft)
  title         String
  imageUrl      String?
  htmlContent   String?
  targetUrl     String?
  sponsorName   String?
  impressions   Int      @default(0)
  clicks        Int      @default(0)
  revenue       Float    @default(0)
  startDate     DateTime
  endDate       DateTime
  createdAt     DateTime @default(now())
  updatedAt     DateTime?

  adImpressions AdImpression[]

  @@index([slot, status])
  @@index([startDate, endDate])
  @@map("advertisements")
}
```

---

### ad_impressions — 广告曝光记录

```prisma
model AdImpression {
  id        String   @id @default(uuid()) @db.Uuid
  adId      String   @db.Uuid
  userId    String?  @db.Uuid
  pageUrl   String?
  clicked   Boolean  @default(false)
  createdAt DateTime @default(now())

  ad        Advertisement @relation(fields: [adId], references: [id], onDelete: Cascade)

  @@index([adId])
  @@index([createdAt])
  @@map("ad_impressions")
}
```

---

### rss_fetch_logs — RSS 抓取日志

```prisma
model RssFetchLog {
  id            String      @id @default(uuid()) @db.Uuid
  sourceId      String      @db.Uuid
  status        FetchStatus
  articlesFound Int         @default(0)
  articlesNew   Int         @default(0)
  durationMs    Int?
  errorMessage  String?
  createdAt     DateTime    @default(now())

  source        Source      @relation(fields: [sourceId], references: [id], onDelete: Cascade)

  @@index([sourceId])
  @@index([status])
  @@index([createdAt])
  @@map("rss_fetch_logs")
}
```

---

### ai_pipeline_logs — AI 处理日志

```prisma
model AiPipelineLog {
  id              String            @id @default(uuid()) @db.Uuid
  articleId       String            @db.Uuid
  status          AIProcessingStatus
  modelUsed       String?
  inputTokens     Int?
  outputTokens    Int?
  durationMs      Int?
  errorMessage    String?
  retryCount      Int               @default(0)
  createdAt       DateTime          @default(now())

  article         Article           @relation(fields: [articleId], references: [id], onDelete: Cascade)

  @@index([articleId])
  @@index([status])
  @@index([createdAt])
  @@map("ai_pipeline_logs")
}
```

---

### error_logs — 系统错误日志

```prisma
model ErrorLog {
  id          String   @id @default(uuid()) @db.Uuid
  source      String
  level       String   @default("error")
  message     String
  stackTrace  String?
  metadata    Json?
  resolved    Boolean  @default(false)
  createdAt   DateTime @default(now())

  @@index([source])
  @@index([level])
  @@index([resolved])
  @@index([createdAt])
  @@map("error_logs")
}
```

---

### admin_users — 管理员

```prisma
model AdminUser {
  id        String   @id @default(uuid()) @db.Uuid
  userId    String   @unique @db.Uuid
  role      String
  createdAt DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id])

  @@map("admin_users")
}
```

---

## Relationships Diagram

```
sources ──1:N── articles ──1:1── signals ──M:N── topics (topic_signals)
                                           │
                                           ├──M:N── trends (trend_signals)
                                           │
                                      bookmarks
                                           │
                                      user_events
                                           │
users ──1:N── user_interests               │
   │                                       │
   ├──1:N── user_subscriptions             │
   │                                       │
   ├──1:N── bookmarks ─────────────────────┘
   │
   ├──1:N── watchlists
   │
   ├──1:N── user_events ──────────────────┘
   │
   └──1:N── admin_users

newsletters
newsletter_subscribers

advertisements ──1:N── ad_impressions

rss_fetch_logs ── FK → sources
ai_pipeline_logs ── FK → articles
error_logs
```

---

## Data Retention

| Table | Retention | Strategy |
|-------|-----------|----------|
| `user_events` | 12 months | Aggregate then delete |
| `ad_impressions` | 90 days | Aggregate into advertisements, then delete |
| `rss_fetch_logs` | 30 days | Delete |
| `ai_pipeline_logs` | 30 days | Delete |
| `error_logs` | 90 days | Delete resolved |
| `signals` | Permanent | Preserve historical data |
| `articles` | Permanent | Preserve referential integrity |

---

## Index Summary

| Table | Index | Columns | Purpose |
|-------|-------|---------|---------|
| `signals` | `idx_signals_overall_score` | `overall_score DESC` | Homepage feed |
| `signals` | `idx_signals_category_score` | `category, overall_score DESC` | Category feed |
| `signals` | `idx_signals_created_at` | `created_at DESC` | Latest feed |
| `signals` | `idx_signals_slug` | `slug` | SEO lookup |
| `articles` | `idx_articles_status` | `status` | Queue processing |
| `articles` | `idx_articles_url` | `url` | Deduplication |
| `articles` | `idx_articles_content_hash` | `content_hash` | Title dedup |
| `user_events` | `idx_events_user_type` | `user_id, event_type` | Interest calc |
| `bookmarks` | `idx_bookmarks_user_id` | `user_id` | User bookmarks |
| `topic_signals` | `idx_topic_signals_topic_id` | `topic_id` | Topic page |
| `trend_signals` | `idx_trend_signals_trend_id` | `trend_id` | Trend page |
| `advertisements` | `idx_ads_slot_status` | `slot, status` | Ad serving |
| `ad_impressions` | `idx_ad_impressions_ad_id` | `ad_id` | Ad analytics |
