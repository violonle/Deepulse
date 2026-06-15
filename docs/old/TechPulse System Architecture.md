# TechPulse System Architecture

> Version: 1.0

---

## 1. Architecture Goals

系统需支持：

- 100k+ 月活访客
- 10k+ 通讯订阅用户
- 1000+ 每日文章摄取量
- AI 处理流水线
- 个性化信息流
- 付费订阅
- 广告系统

核心目标：

1. 简洁性（Simplicity）
2. 可扩展性（Scalability）
3. 低运营成本（Low operating cost）
4. 快速开发（Fast development）

---

## 2. Architecture Overview

```
RSS Sources
     |
     v
----------------
 Source Fetcher
----------------
     |
     v
----------------
 AI Processing
----------------
     |
     v
----------------
  PostgreSQL
----------------
   /    |    \
  v     v     v
Website  Newsletter  Admin
```

---

## 3. Tech Stack

### Frontend

| 类别 | 选型 |
|------|------|
| 框架 | Next.js 15（App Router） |
| 语言 | TypeScript |
| UI | TailwindCSS + Shadcn UI |
| 状态管理 | TanStack Query |
| 埋点分析 | PostHog |

### Backend

| 类别 | 选型 |
|------|------|
| 运行时 | Node.js |
| API 层 | Next.js Route Handlers |
| 任务队列 | BullMQ |
| 缓存 | Redis |

### Database

| 类别 | 选型 |
|------|------|
| 数据库 | PostgreSQL |
| ORM | Prisma |

### 第三方服务

| 类别 | 选型 |
|------|------|
| 认证 | Clerk |
| 支付 | Stripe |
| 通讯邮件 | Beehiiv |
| AI 主力模型 | OpenAI GPT-5.x |
| AI 备用模型 | GPT-5-mini |

---

## 4. Domain Model

核心实体关系：

```
sources ──1:N── articles ──1:1── signals ──M:N── topics
                                          │
                                          ├──M:N── trends
                                          │
                                     bookmarks ── users
                                          │
                                     user_events ── users
                                          │
users ──1:N── user_interests             │
   │                                      │
   ├──1:N── user_subscriptions            │
   │                                      │
   ├──1:N── watchlists ──────────────────┘
   │
   └──1:N── admin_users

newsletters
newsletter_subscribers

advertisements ──1:N── ad_impressions

rss_fetch_logs ── FK → sources
ai_pipeline_logs ── FK → articles
error_logs
```

**核心流程：**

```
RSS Sources → articles → AI Pipeline → signals → Ranking Engine
                                                       ↓
                                          ┌─────────────┼─────────────┐
                                          ↓             ↓             ↓
                                        Website     Newsletter    Admin
                                          ↓
                                    topics / trends (自动关联)
                                          ↓
                                    SEO Pages (/news, /topic, /trends)
```

---

## 5. Database Design

### 5.0 数据库约定

**ORM：** Prisma  
**数据库：** PostgreSQL (Neon)

**通用约定：**
- 所有主键使用 `UUID`（Prisma `@default(uuid())`）
- 时间字段使用 `DateTime @default(now())`
- 软删除：核心业务表（signals、articles）不使用软删除，直接物理删除；用户相关表保留数据
- 外键级联：删除用户时级联删除 `bookmarks`、`user_interests`、`user_events`、`watchlists`
- 所有 `score` 字段类型为 `Float`，范围 0–100
- `tags` / `why_it_matters` / `entities` 使用 `Json` 类型存储

---

### 5.1 枚举定义

```
// 文章状态
enum ArticleStatus {
  pending
  processed
  failed
}

// Signal 分类
enum SignalCategory {
  ai
  ev
  energy
  climate_tech
  robotics
  semiconductors
  space
}

// 用户订阅计划
enum UserPlan {
  free
  pro
  intelligence
}

// 广告位
enum AdSlot {
  HEADER
  SIDEBAR_TOP
  SIDEBAR_MIDDLE
  FEED_INLINE
  NEWSLETTER_TOP
  NEWSLETTER_MIDDLE
  NEWSLETTER_BOTTOM
}

// 广告类型
enum AdType {
  image
  html
  sponsor
  newsletter_sponsor
}

// 广告状态
enum AdStatus {
  draft
  active
  paused
  ended
}

// Newsletter 类型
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

// Newsletter 状态
enum NewsletterStatus {
  draft
  scheduled
  sending
  sent
  failed
}

// Watchlist 类型
enum WatchlistType {
  company
  topic
  keyword
}

// 用户事件类型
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

// RSS 抓取状态
enum FetchStatus {
  success
  failed
  timeout
}

// AI 处理状态
enum AIProcessingStatus {
  pending
  processing
  completed
  failed
}
```

---

### 5.2 `sources` — 新闻来源

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `name` | String | NOT NULL | 来源名称 |
| `rss_url` | String | UNIQUE, NOT NULL | RSS 地址 |
| `homepage_url` | String | NOT NULL | 主页地址 |
| `country` | String | | 国家代码（US/CN/EU） |
| `language` | String | DEFAULT 'en' | 语言代码 |
| `active` | Boolean | DEFAULT true | 是否启用 |
| `fetch_interval_minutes` | Int | DEFAULT 10 | 抓取间隔（分钟） |
| `last_fetched_at` | DateTime | | 上次抓取时间 |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |
| `updated_at` | DateTime | | 更新时间 |

**索引：**
- `idx_sources_active` ON (`active`) — 筛选启用源
- `idx_sources_rss_url` UNIQUE ON (`rss_url`) — 去重

---

### 5.3 `articles` — 原始文章元数据

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `source_id` | UUID | FK → sources.id, NOT NULL | 来源 ID |
| `title` | String | NOT NULL | 标题 |
| `url` | String | UNIQUE, NOT NULL | 原文链接 |
| `published_at` | DateTime | NOT NULL | 发布时间 |
| `content_hash` | String | | SHA256(title) 去重哈希 |
| `status` | ArticleStatus | DEFAULT pending | 处理状态 |
| `fetch_attempt_count` | Int | DEFAULT 0 | 抓取重试次数 |
| `error_message` | String | | 失败原因 |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |

**索引：**
- `idx_articles_source_id` ON (`source_id`) — 按来源查询
- `idx_articles_status` ON (`status`) — 筛选待处理
- `idx_articles_content_hash` ON (`content_hash`) — 去重比对
- `idx_articles_url` UNIQUE ON (`url`) — URL 唯一
- `idx_articles_published_at` ON (`published_at` DESC) — 时间排序

**外键：** `source_id` → `sources.id` ON DELETE CASCADE

---

### 5.4 `signals` — AI 生成信号层

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `article_id` | UUID | FK → articles.id, UNIQUE, NOT NULL | 关联文章（1:1） |
| `slug` | String | UNIQUE, NOT NULL | SEO URL slug |
| `category` | SignalCategory | NOT NULL | 主分类 |
| `summary` | String(500) | NOT NULL | 100–150 字摘要 |
| `why_it_matters` | Json | NOT NULL | 3–5 条重要性说明 |
| `tags` | Json | NOT NULL | 3–10 个标签 |
| `entities` | Json | | AI 提取的实体 |
| `importance_score` | Float | NOT NULL | 重要性 0–100 |
| `novelty_score` | Float | NOT NULL | 新颖性 0–100 |
| `trend_score` | Float | NOT NULL | 趋势关联 0–100 |
| `recency_score` | Float | NOT NULL | 时效性 0–100 |
| `discussion_score` | Float | DEFAULT 0 | 讨论度 0–100 |
| `overall_score` | Float | NOT NULL | 综合评分 |
| `view_count` | Int | DEFAULT 0 | 浏览次数 |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |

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

**索引：**
- `idx_signals_overall_score` ON (`overall_score` DESC) — 首页排序
- `idx_signals_category_score` ON (`category`, `overall_score` DESC) — 分类页排序
- `idx_signals_created_at` ON (`created_at` DESC) — 最新排序
- `idx_signals_slug` UNIQUE ON (`slug`) — SEO 查询
- `idx_signals_article_id` UNIQUE ON (`article_id`) — 1:1 关联

**外键：** `article_id` → `articles.id` ON DELETE CASCADE

---

### 5.5 `users` — 用户表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键（Clerk userId） |
| `email` | String | UNIQUE, NOT NULL | 邮箱 |
| `name` | String | | 姓名 |
| `plan` | UserPlan | DEFAULT free | 订阅计划 |
| `stripe_customer_id` | String | UNIQUE | Stripe 客户 ID |
| `beehiiv_subscriber_id` | String | | Beehiiv 订阅者 ID |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |
| `updated_at` | DateTime | | 更新时间 |

**索引：**
- `idx_users_email` UNIQUE ON (`email`)
- `idx_users_stripe_customer_id` ON (`stripe_customer_id`) — Stripe Webhook 查询

---

### 5.6 `user_subscriptions` — 用户订阅记录

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `user_id` | UUID | FK → users.id, NOT NULL | 用户 ID |
| `stripe_subscription_id` | String | UNIQUE, NOT NULL | Stripe 订阅 ID |
| `stripe_price_id` | String | NOT NULL | Stripe 价格 ID |
| `plan` | UserPlan | NOT NULL | 订阅计划 |
| `status` | String | NOT NULL | active / canceled / past_due / trialing |
| `current_period_start` | DateTime | | 当前周期开始 |
| `current_period_end` | DateTime | | 当前周期结束 |
| `canceled_at` | DateTime | | 取消时间 |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |
| `updated_at` | DateTime | | 更新时间 |

**索引：**
- `idx_subscriptions_user_id` ON (`user_id`)
- `idx_subscriptions_stripe_id` UNIQUE ON (`stripe_subscription_id`)
- `idx_subscriptions_status` ON (`status`)

**外键：** `user_id` → `users.id` ON DELETE CASCADE

---

### 5.7 `user_interests` — 用户兴趣向量

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `user_id` | UUID | FK → users.id, NOT NULL | 用户 ID |
| `category` | SignalCategory | NOT NULL | 兴趣分类 |
| `weight` | Float | DEFAULT 0.5, NOT NULL | 权重 0–1 |
| `source` | String | DEFAULT 'implicit' | 来源：implicit/explicit |
| `updated_at` | DateTime | | 更新时间 |

**约束：** UNIQUE (`user_id`, `category`) — 每用户每分类一条

**索引：**
- `idx_interests_user_id` ON (`user_id`)

**外键：** `user_id` → `users.id` ON DELETE CASCADE

---

### 5.8 `bookmarks` — 收藏

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `user_id` | UUID | FK → users.id, NOT NULL | 用户 ID |
| `signal_id` | UUID | FK → signals.id, NOT NULL | Signal ID |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |

**约束：** UNIQUE (`user_id`, `signal_id`) — 防止重复收藏

**索引：**
- `idx_bookmarks_user_id` ON (`user_id`) — 用户收藏列表
- `idx_bookmarks_signal_id` ON (`signal_id`) — 收藏计数

**外键：**
- `user_id` → `users.id` ON DELETE CASCADE
- `signal_id` → `signals.id` ON DELETE CASCADE

---

### 5.9 `watchlists` — 监控列表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `user_id` | UUID | FK → users.id, NOT NULL | 用户 ID |
| `type` | WatchlistType | NOT NULL | 监控类型 |
| `keyword` | String | NOT NULL | 关键词/公司名/主题 |
| `notify_email` | Boolean | DEFAULT true | 是否邮件通知 |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |

**约束：** UNIQUE (`user_id`, `type`, `keyword`)

**索引：**
- `idx_watchlists_user_id` ON (`user_id`)
- `idx_watchlists_keyword` ON (`keyword`) — 匹配 signal

**外键：** `user_id` → `users.id` ON DELETE CASCADE

---

### 5.10 `user_events` — 用户行为追踪

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `user_id` | UUID | FK → users.id, NULLABLE | 用户 ID（匿名为空） |
| `event_type` | UserEventType | NOT NULL | 事件类型 |
| `signal_id` | UUID | FK → signals.id, NULLABLE | 关联 Signal |
| `category` | SignalCategory | | 浏览的分类 |
| `search_query` | String | | 搜索关键词 |
| `metadata` | Json | | 额外数据 |
| `session_id` | String | | 会话 ID |
| `created_at` | DateTime | DEFAULT now() | 事件时间 |

**索引：**
- `idx_events_user_id` ON (`user_id`) — 用户行为分析
- `idx_events_user_type` ON (`user_id`, `event_type`) — 兴趣向量计算
- `idx_events_created_at` ON (`created_at`) — 时间范围查询
- `idx_events_signal_id` ON (`signal_id`) — Signal 点击统计

**外键：**
- `user_id` → `users.id` ON DELETE SET NULL
- `signal_id` → `signals.id` ON DELETE SET NULL

**数据保留：** 超过 12 个月的事件定期归档或删除

---

### 5.11 `topics` — 主题实体

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `name` | String | UNIQUE, NOT NULL | 主题名称（OpenAI, Tesla） |
| `slug` | String | UNIQUE, NOT NULL | SEO slug |
| `description` | String | | 主题描述 |
| `category` | SignalCategory | | 所属分类 |
| `logo_url` | String | | Logo 图片 |
| `signal_count` | Int | DEFAULT 0 | 关联 Signal 数（缓存） |
| `is_trending` | Boolean | DEFAULT false | 是否热门 |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |
| `updated_at` | DateTime | | 更新时间 |

**索引：**
- `idx_topics_slug` UNIQUE ON (`slug`)
- `idx_topics_category` ON (`category`)
- `idx_topics_trending` ON (`is_trending`) WHERE `is_trending = true`
- `idx_topics_signal_count` ON (`signal_count` DESC)

---

### 5.12 `topic_signals` — 主题-Signal 映射

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `topic_id` | UUID | FK → topics.id, NOT NULL | 主题 ID |
| `signal_id` | UUID | FK → signals.id, NOT NULL | Signal ID |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |

**约束：** UNIQUE (`topic_id`, `signal_id`)

**索引：**
- `idx_topic_signals_topic_id` ON (`topic_id`) — Topic 页查询
- `idx_topic_signals_signal_id` ON (`signal_id`) — 反向查询

**外键：**
- `topic_id` → `topics.id` ON DELETE CASCADE
- `signal_id` → `signals.id` ON DELETE CASCADE

---

### 5.13 `trends` — 趋势实体

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `name` | String | UNIQUE, NOT NULL | 趋势名称（AI Agents, Battery Tech） |
| `slug` | String | UNIQUE, NOT NULL | SEO slug |
| `description` | String | | 趋势描述 |
| `category` | SignalCategory | | 所属分类 |
| `signal_count` | Int | DEFAULT 0 | 关联 Signal 数 |
| `momentum_score` | Float | DEFAULT 0 | 趋势动量（近期增长速度） |
| `is_active` | Boolean | DEFAULT true | 是否活跃趋势 |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |
| `updated_at` | DateTime | | 更新时间 |

**索引：**
- `idx_trends_slug` UNIQUE ON (`slug`)
- `idx_trends_category` ON (`category`)
- `idx_trends_momentum` ON (`momentum_score` DESC)
- `idx_trends_active` ON (`is_active`) WHERE `is_active = true`

---

### 5.14 `trend_signals` — 趋势-Signal 映射

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `trend_id` | UUID | FK → trends.id, NOT NULL | 趋势 ID |
| `signal_id` | UUID | FK → signals.id, NOT NULL | Signal ID |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |

**约束：** UNIQUE (`trend_id`, `signal_id`)

**索引：**
- `idx_trend_signals_trend_id` ON (`trend_id`) — Trend 页查询
- `idx_trend_signals_signal_id` ON (`signal_id`)

**外键：**
- `trend_id` → `trends.id` ON DELETE CASCADE
- `signal_id` → `signals.id` ON DELETE CASCADE

---

### 5.15 `newsletters` — 通讯记录

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `name` | String | NOT NULL | 通讯名称 |
| `type` | NewsletterType | NOT NULL | 通讯类型 |
| `status` | NewsletterStatus | DEFAULT draft | 状态 |
| `content_html` | String | | 生成的 HTML 内容 |
| `signal_ids` | Json | | 包含的 Signal ID 列表 |
| `recipient_count` | Int | DEFAULT 0 | 发送人数 |
| `open_rate` | Float | | 打开率 |
| `click_rate` | Float | | 点击率 |
| `unsubscribe_count` | Int | DEFAULT 0 | 退订数 |
| `beehiiv_campaign_id` | String | | Beehiiv 活动 ID |
| `scheduled_at` | DateTime | | 计划发送时间 |
| `sent_at` | DateTime | | 实际发送时间 |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |

**索引：**
- `idx_newsletters_type_status` ON (`type`, `status`)
- `idx_newsletters_sent_at` ON (`sent_at` DESC)

---

### 5.16 `newsletter_subscribers` — 通讯订阅者

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `user_id` | UUID | FK → users.id, NULLABLE | 关联用户（可选） |
| `email` | String | UNIQUE, NOT NULL | 邮箱 |
| `beehiiv_subscriber_id` | String | | Beehiiv 订阅者 ID |
| `status` | String | DEFAULT 'active' | active / unsubscribed |
| `subscribed_at` | DateTime | DEFAULT now() | 订阅时间 |
| `unsubscribed_at` | DateTime | | 退订时间 |

**索引：**
- `idx_subscribers_email` UNIQUE ON (`email`)
- `idx_subscribers_status` ON (`status`)

---

### 5.17 `advertisements` — 广告

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `slot` | AdSlot | NOT NULL | 广告位 |
| `type` | AdType | NOT NULL | 广告类型 |
| `status` | AdStatus | DEFAULT draft | 广告状态 |
| `title` | String | NOT NULL | 标题 |
| `image_url` | String | | 图片地址 |
| `html_content` | String | | HTML 广告内容 |
| `target_url` | String | | 目标链接 |
| `sponsor_name` | String | | 赞助商名称 |
| `impressions` | Int | DEFAULT 0 | 曝光次数 |
| `clicks` | Int | DEFAULT 0 | 点击次数 |
| `revenue` | Float | DEFAULT 0 | 收入 |
| `start_date` | DateTime | NOT NULL | 开始日期 |
| `end_date` | DateTime | NOT NULL | 结束日期 |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |
| `updated_at` | DateTime | | 更新时间 |

**索引：**
- `idx_ads_slot_status` ON (`slot`, `status`) — 按广告位查询活跃广告
- `idx_ads_dates` ON (`start_date`, `end_date`) — 时间范围过滤

---

### 5.18 `ad_impressions` — 广告曝光记录

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `ad_id` | UUID | FK → advertisements.id, NOT NULL | 广告 ID |
| `user_id` | UUID | FK → users.id, NULLABLE | 用户 ID |
| `page_url` | String | | 曝光页面 |
| `clicked` | Boolean | DEFAULT false | 是否点击 |
| `created_at` | DateTime | DEFAULT now() | 曝光时间 |

**索引：**
- `idx_ad_impressions_ad_id` ON (`ad_id`) — 广告统计
- `idx_ad_impressions_created_at` ON (`created_at`) — 时间范围聚合

**数据保留：** 超过 90 天的记录聚合后删除

---

### 5.19 `rss_fetch_logs` — RSS 抓取日志

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `source_id` | UUID | FK → sources.id, NOT NULL | 来源 ID |
| `status` | FetchStatus | NOT NULL | 抓取状态 |
| `articles_found` | Int | DEFAULT 0 | 发现文章数 |
| `articles_new` | Int | DEFAULT 0 | 新增文章数 |
| `duration_ms` | Int | | 耗时（毫秒） |
| `error_message` | String | | 错误信息 |
| `created_at` | DateTime | DEFAULT now() | 抓取时间 |

**索引：**
- `idx_fetch_logs_source_id` ON (`source_id`)
- `idx_fetch_logs_status` ON (`status`)
- `idx_fetch_logs_created_at` ON (`created_at`)

**数据保留：** 超过 30 天的日志定期删除

---

### 5.20 `ai_pipeline_logs` — AI 处理日志

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `article_id` | UUID | FK → articles.id, NOT NULL | 文章 ID |
| `status` | AIProcessingStatus | NOT NULL | 处理状态 |
| `model_used` | String | | 使用的模型（gpt-5 / gpt-5-mini） |
| `input_tokens` | Int | | 输入 token 数 |
| `output_tokens` | Int | | 输出 token 数 |
| `duration_ms` | Int | | 处理耗时 |
| `error_message` | String | | 错误信息 |
| `retry_count` | Int | DEFAULT 0 | 重试次数 |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |

**索引：**
- `idx_ai_logs_article_id` ON (`article_id`)
- `idx_ai_logs_status` ON (`status`)
- `idx_ai_logs_created_at` ON (`created_at`)

**数据保留：** 超过 30 天的日志定期删除

---

### 5.21 `error_logs` — 系统错误日志

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `source` | String | NOT NULL | 错误来源（rss-fetch / ai-pipeline / stripe / beehiiv） |
| `level` | String | DEFAULT 'error' | error / warning / critical |
| `message` | String | NOT NULL | 错误信息 |
| `stack_trace` | String | | 堆栈信息 |
| `metadata` | Json | | 额外上下文 |
| `resolved` | Boolean | DEFAULT false | 是否已解决 |
| `created_at` | DateTime | DEFAULT now() | 发生时间 |

**索引：**
- `idx_error_logs_source` ON (`source`)
- `idx_error_logs_level` ON (`level`)
- `idx_error_logs_resolved` ON (`resolved`) WHERE `resolved = false`
- `idx_error_logs_created_at` ON (`created_at`)

**数据保留：** 超过 90 天的日志定期删除

---

### 5.22 `admin_users` — 管理员

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | UUID | PK | 主键 |
| `user_id` | UUID | FK → users.id, UNIQUE, NOT NULL | 关联用户 |
| `role` | String | NOT NULL | admin / editor / viewer |
| `created_at` | DateTime | DEFAULT now() | 创建时间 |

---

### 5.23 数据库关系总览

```
sources ──1:N── articles ──1:1── signals ──M:N── topics (topic_signals)
                                           │
                                           ├──M:N── trends (trend_signals)
                                           │
                                           ├──M:N── watchlists (keyword match)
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

### 5.24 查询模式与索引策略

**核心查询路径：**

| 查询场景 | WHERE 条件 | ORDER BY | 使用索引 |
|----------|-----------|----------|---------|
| 首页 Feed | category = ? (可选) | overall_score DESC | `idx_signals_overall_score` |
| 最新 Feed | — | created_at DESC | `idx_signals_created_at` |
| 分类 Feed | category = ? | overall_score DESC | `idx_signals_category_score` |
| Topic 页 | topic_id = ? | signals.created_at DESC | `idx_topic_signals_topic_id` |
| Trend 页 | trend_id = ? | signals.created_at DESC | `idx_trend_signals_trend_id` |
| 用户收藏 | user_id = ? | bookmarks.created_at DESC | `idx_bookmarks_user_id` |
| 用户行为 | user_id = ? AND event_type = ? | created_at DESC | `idx_events_user_type` |
| 广告查询 | slot = ? AND status = 'active' | — | `idx_ads_slot_status` |
| 待处理文章 | status = 'pending' | created_at ASC | `idx_articles_status` |
| 搜索 | 全文搜索 | relevance | PostgreSQL GIN 索引 |

---

### 5.25 Slug 生成规则

| 实体 | Slug 来源 | 规则 |
|------|----------|------|
| Signal | article.title | `slugify(title)` — 小写、连字符、去特殊字符、截断 80 字符 |
| Topic | topic.name | `slugify(name)` — 如 `OpenAI` → `openai` |
| Trend | trend.name | `slugify(name)` — 如 `AI Agents` → `ai-agents` |
| Category | enum value | 直接使用枚举值：`ai`, `ev`, `energy` 等 |

**Slug 唯一性：** 如冲突，追加短 UUID 后缀（如 `tesla-a3b2`）。

---

### 5.26 数据保留策略

| 表 | 保留周期 | 策略 |
|----|---------|------|
| `user_events` | 12 个月 | 聚合后删除原始记录 |
| `ad_impressions` | 90 天 | 聚合到 `advertisements` 后删除 |
| `rss_fetch_logs` | 30 天 | 直接删除 |
| `ai_pipeline_logs` | 30 天 | 直接删除 |
| `error_logs` | 90 天 | 已解决的删除 |
| `signals` | 永久 | 保留历史趋势数据 |
| `articles` | 永久 | 保留引用完整性 |

---

### 5.27 Prisma Schema 约定

**命名：**
- 表名：snake_case 复数（`user_events`, `topic_signals`）
- 字段名：snake_case（`overall_score`, `created_at`）
- 枚举名：PascalCase（`ArticleStatus`, `SignalCategory`）
- 关系名：PascalCase 单数（`User`, `Article`）

**模型示例：**

```prisma
model Signal {
  id               String         @id @default(uuid()) @db.Uuid
  articleId        String         @unique @db.Uuid
  slug             String         @unique
  category         SignalCategory
  summary          String         @db.VarChar(500)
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
  article          Article        @relation(fields: [articleId], references: [id], onDelete: Cascade)
  bookmarks        Bookmark[]
  userEvents       UserEvent[]
  topicSignals     TopicSignal[]
  trendSignals     TrendSignal[]

  @@index([overallScore(sort: Desc)])
  @@index([category, overallScore(sort: Desc)])
  @@index([createdAt(sort: Desc)])
}
```

**Migration 规则：**
- 所有数据库变更必须通过 Prisma Migration
- Migration 文件不得手动编辑
- 新增字段必须设置默认值或允许 nullable
- 删除字段前确认无代码引用

---

## 6. RSS Fetching Service

**调度频率：** 每 10 分钟

**工作流：**

```
Fetch RSS
    ↓
Normalize
    ↓
Deduplicate
    ↓
Store Article
    ↓
Queue AI Processing
```

**去重策略：**

- `SHA256(title)` 哈希
- URL 唯一性校验
- 语义相似度比对

---

## 7. AI Pipeline

**输入：** Article  
**输出：** Signal + Entity 映射

**Prompt 任务：**

1. 分类（Categorize）
2. 打标签（Tag）
3. 摘要（Summarize）
4. 重要性说明（Why It Matters）
5. 实体提取（Entity Extraction）
6. 打分（Score）

**生成规格：**

| 输出类型 | 规格 | 存储目标 |
|----------|------|---------|
| Summary | 100–150 字 | `signals.summary` |
| Why It Matters | 3–5 个要点 | `signals.why_it_matters` (Json) |
| Category | 单一分类 | `signals.category` |
| Tags | 3–10 个标签 | `signals.tags` (Json) |
| Entities | 公司/人物/技术/国家 | `signals.entities` (Json) |
| Scores | 0–100 分 | `signals.importance_score` 等 |

**实体提取规则：**

AI 必须从每篇文章中提取以下实体：

| 实体类型 | 说明 | 示例 |
|----------|------|------|
| Companies | 公司/组织 | Tesla, OpenAI, Nvidia |
| People | 人物 | Elon Musk, Sam Altman |
| Technologies | 技术/产品 | LLM, AI Agents, Battery |
| Countries | 国家/地区 | US, China, EU |

提取的实体存入 `signals.entities` (JSON)，同时：
- 自动匹配 `topics` 表，创建 `topic_signals` 映射
- 自动匹配 `trends` 表，创建 `trend_signals` 映射
- 更新 `topics.signal_count` 和 `trends.signal_count` 缓存计数

所有输出存入 `signals` 表。

---

## 8. Scoring Engine

| 维度 | 说明 | 权重 |
|------|------|------|
| Importance（重要性） | 行业影响力 | 40% |
| Novelty（新颖性） | 信息独特程度 | 20% |
| Trend（趋势）| 与当前趋势的契合度 | 20% |
| Recency（时效性） | 发布新鲜度 | 20% |

**综合评分公式：**

```
overall_score = importance × 0.4 + novelty × 0.2 + trend × 0.2 + recency × 0.2
```

---

## 9. Search System

| 阶段 | 方案 |
|------|------|
| V1 | PostgreSQL 全文搜索 |
| V2（流量增长后） | OpenSearch |

---

## 10. Personalization

**行为追踪：**

- 文章点击
- 收藏（Bookmark）
- 通讯打开
- 通讯点击
- 分类浏览
- 搜索词

**兴趣向量示例：**

```
AI     = 0.9
EV     = 0.8
Space  = 0.2
```

**个性化评分：**

```
personalized_score = overall_score + interest_boost
```

---

## 11. Feed Generation

| Feed 类型 | 内容 |
|-----------|------|
| 首页 Feed | Top Signals / Latest Signals / Trending Signals |
| 分类 Feed | 按分类过滤 |
| 个人 Feed | 按用户兴趣排序 |

---

## 12. Signal Pages

**URL 格式：** `/news/[slug]`

**页面内容：**

- 标题（Title）
- 摘要（Summary）
- 重要性说明（Why It Matters）
- 标签（Tags）
- 来源（Source）
- 发布日期（Published Date）
- 相关 Signals
- 原文跳转按钮

> 注意：不存储完整文章正文。

---

## 13. Topic Pages

**示例路径：**

- `/topic/openai`
- `/topic/tesla`
- `/topic/nvidia`
- `/topic/spacex`

**自动生成，用途：**

- SEO 优化
- 内容发现
- 话题订阅

---

## 14. Trend Pages

**示例路径：**

- `/trends/ai-agents`
- `/trends/battery-tech`
- `/trends/chips`

**自动生成，用途：**

- SEO 优化
- 趋势监控

---

## 15. Newsletter System

**服务提供商：** Beehiiv

| 通讯类型 | 内容 | 频率 |
|----------|------|------|
| Daily Newsletter | Top 10 Signals | 每天 |
| Weekly Newsletter | Top 50 Signals | 每周日 |
| AI Daily | AI 领域精选 | 每天 |
| EV Daily | 电动车领域精选 | 每天 |
| Energy Weekly | 能源领域精选 | 每周 |
| Semiconductor Weekly | 半导体领域精选 | 每周 |
| Space Weekly | 航天领域精选 | 每周 |

**生成流程：**

```
Query Top Signals
      ↓
Generate Intro
      ↓
Generate Newsletter HTML
      ↓
Push to Beehiiv
      ↓
Send
```

---

## 16. Advertising Architecture

**广告位（Ad Slots）：**

- `HEADER`
- `SIDEBAR_TOP`
- `SIDEBAR_MIDDLE`
- `FEED_INLINE`
- `NEWSLETTER_TOP`
- `NEWSLETTER_MIDDLE`
- `NEWSLETTER_BOTTOM`

**广告类型：**

- Image（图片广告）
- HTML（富文本广告）
- Sponsor（赞助广告）

**追踪指标：**

- Impression（曝光）
- Click（点击）
- CTR（点击率）
- Revenue（收入）

---

## 17. Analytics

**服务提供商：** PostHog

**追踪事件：**

- 页面浏览（Page Views）
- 通讯注册（Newsletter Signups）
- 通讯打开率（Open Rate）
- 通讯点击率（Click Rate）
- 收藏（Bookmarks）
- 付费转化（Premium Conversions）
- 营收（Revenue）
- 留存（Retention）

---

## 18. Background Jobs

**使用 BullMQ 队列：**

| 队列名称 | 职责 | 触发频率 |
|----------|------|---------|
| `rss-fetch` | 抓取 RSS | 每 10 分钟 |
| `article-process` | 处理文章（去重+入队 AI） | 事件触发 |
| `ai-pipeline` | AI 分类/摘要/评分 | 事件触发 |
| `topic-assign` | 关联 Signal ↔ Topics | AI 处理后 |
| `trend-detect` | 检测趋势、关联 Signal ↔ Trends | 每小时 |
| `interest-calculate` | 更新用户兴趣向量 | 每天 |
| `newsletter-generate` | 生成通讯 | 每天/每周 |
| `newsletter-send` | 发送通讯 | 生成后 |
| `ad-rotation` | 广告轮播与过期检查 | 每小时 |
| `analytics-aggregation` | 聚合统计数据 | 每天 |
| `data-cleanup` | 清理过期日志数据 | 每天 |
| `watchlist-match` | 匹配 Watchlist ↔ 新 Signals | AI 处理后 |

---

## 19. Security

- 请求速率限制（Rate limiting）
- 爬虫防护（Bot protection）
- 垃圾邮件防护（Spam protection）
- 管理后台 RBAC 权限控制
- Stripe Webhook 签名验证

---

## 20. Deployment

| 组件 | 部署平台 |
|------|----------|
| Frontend | Vercel |
| Database | Neon PostgreSQL |
| Redis | Upstash |
| Background Workers | Railway |
| Storage | Cloudflare R2 |

---

## 21. Scaling Roadmap

| 阶段 | 用户规模 | 架构策略 |
|------|----------|----------|
| Phase 1 | 0–10k 用户 | 单一数据库 |
| Phase 2 | 10k–100k 用户 | 读副本 + OpenSearch |
| Phase 3 | 100k+ 用户 | 独立 Worker 集群 + 独立分析管道 + CDN 优化 |

---

## Guiding Principle

> TechPulse 是一个**信号发现平台（Signal Discovery Platform）**。
>
> 其核心价值来自于：
> - **排序（Ranking）**
> - **个性化（Personalization）**
> - **趋势检测（Trend Detection）**
>
> 而非复制内容本身。
