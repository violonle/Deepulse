# TechPulse Architecture V4

Version: 4.0

Status: System Architecture Specification

Purpose:

Define the complete system architecture, domain model, data flow, database structure and engineering principles for TechPulse.

This document is the technical source of truth for engineers, Claude Code and future contributors.

---

# 一、架构原则

## 1.1 核心原则

TechPulse 的本质不是新闻网站。

而是：

AI-Powered Signal Discovery Platform

---

系统必须优先满足：

Signal Discovery

↓

Personalization

↓

Intelligence

---

而不是：

News Publishing

---

## 1.2 技术原则

优先：

简单

稳定

低成本

快速迭代

---

避免：

过度工程化

过早微服务

复杂分布式系统

---

V1必须保持：

Monolithic Architecture

---

# 二、系统架构

## 2.1 高层架构

RSS Sources

↓

Ingestion Layer

↓

Deduplication Layer

↓

AI Intelligence Layer

↓

Signal Layer

↓

Follow Layer

↓

Intelligence Layer

↓

Website

↓

Newsletter

↓

Analytics

---

## 2.2 核心理念

Website

=

Primary Product

---

Newsletter

=

Distribution Layer

---

Premium价值必须优先存在于网站。

Newsletter负责：

提醒

召回

分发

增长

---

# 三、领域模型（Domain Model）

V4开始统一采用：

三层产品架构。

---

## Layer 1

Signal Layer

---

职责：

帮助用户知道：

发生了什么。

---

包含：

Signals

Topics

Categories

Search

Bookmarks

---

## Layer 2

Follow Layer

---

职责：

帮助用户持续追踪。

---

包含：

Follow Company

Follow Topic

Follow Trend

Personalized Feed

Interest Graph

---

## Layer 3

Intelligence Layer

---

职责：

帮助用户发现未来变化。

---

包含：

Watchlists

Trend Reports

Trend Alerts

AI Analyst

Premium Newsletter

---

# 四、数据流架构

## Step 1

RSS抓取

---

输入：

RSS

Blog

Press Release

Research Sources

---

输出：

Articles

---

## Step 2

去重

---

URL去重

Title Hash

Semantic Similarity

---

输出：

Unique Articles

---

## Step 3

AI处理

---

生成：

Summary

Why It Matters

Category

Tags

Entities

Scores

---

输出：

Signal

---

## Step 4

趋势分析

---

生成：

Topic

Trend

Trend Score

Trend Signals

---

输出：

Trend Intelligence

---

## Step 5

用户层

---

Follow

Bookmark

Search

Newsletter

Watchlist

---

# 五、数据库设计

## 5.1 Design Principles

禁止存储：

原始文章全文

原始HTML

媒体内容

转载内容

---

允许存储：

标题

来源

URL

摘要

标签

实体

评分

趋势

---

# 六、核心数据表

## Sources

新闻来源

```text
id
name
rss_url
homepage_url
language
country
active
created_at
updated_at
```

---

## Articles

原始文章元数据

```text
id
source_id
title
url
published_at
content_hash
status
created_at
```

---

status

```text
pending

processed

failed
```

---

## Signals

AI生成层

```text
id
article_id

title

summary

why_it_matters

category

tags

entities

importance_score

novelty_score

trend_score

recency_score

overall_score

created_at
```

---

# 七、Topics系统

Topic是SEO与个性化核心。

---

例如：

OpenAI

Tesla

Nvidia

Anthropic

SpaceX

---

## Topics

```text
id

name

slug

description

signal_count

created_at
```

---

## Topic Signals

多对多关系

```text
topic_id

signal_id
```

---

# 八、Trends系统

Trend是Premium核心。

---

例如：

AI Agents

Battery Tech

Nuclear Energy

Humanoid Robotics

Inference

---

## Trends

```text
id

name

slug

description

trend_score

signal_count

created_at
```

---

## Trend Signals

```text
trend_id

signal_id
```

---

Trend页面：

/trends/[slug]

---

Trend是趋势发现核心。

---

# 九、用户系统

## Users

```text
id

email

name

avatar

plan

created_at
```

---

plan

```text
free

premium

enterprise
```

---

# 十、Follow Layer（V4新增核心）

Follow不是Premium功能。

Follow是免费功能。

---

## User Follows

```text
id

user_id

entity_type

entity_id

created_at
```

---

entity_type

```text
company

topic

trend
```

---

示例：

用户关注：

OpenAI

Tesla

AI Agents

---

系统生成：

个性化首页

个性化排序

个性化Newsletter

---

## Follow Limits

Free

20

---

Premium

Unlimited

---

# 十一、Interest Graph

Follow只是显式兴趣。

---

系统同时记录：

点击

搜索

收藏

Newsletter点击

访问记录

---

生成：

User Interest Graph

```text
AI = 0.9

EV = 0.7

Space = 0.2
```

---

用于：

Feed排序

推荐系统

Newsletter排序

---

# 十二、Bookmarks

```text
id

user_id

signal_id

created_at
```

---

用于：

知识积累

长期检索

---

# 十三、Watchlists（Premium）

Watchlist ≠ Follow

---

Follow

关注

---

Watchlist

监控

---

## Watchlists

```text
id

user_id

entity_type

entity_id

alert_enabled

created_at
```

---

entity_type

```text
company

topic

trend

keyword
```

---

例如：

OpenAI

Tesla

Battery

AI Agents

---

Premium专属功能。

# 十四、Trend Intelligence Architecture

Trend Intelligence 是 Premium 的核心能力。

也是未来 Enterprise 的基础。

---

目标：

不是告诉用户：

发生了什么。

---

而是帮助用户发现：

正在形成什么趋势。

未来可能发生什么。

---

## Trend Intelligence Pipeline

Signals

↓

Entity Extraction

↓

Topic Mapping

↓

Trend Detection

↓

Trend Scoring

↓

Trend Reports

---

输出：

Trend Intelligence Objects

---

# 十五、Trend Reports

Trend Report 是 Premium 核心资产。

---

## Trend Reports

```text
id

trend_id

period

summary

key_events

key_companies

trend_score

future_outlook

generated_at
```

---

period

```text
7d

30d

90d

180d
```

---

示例：

AI Agents

过去30天

---

生成：

趋势摘要

关键事件

重要企业

技术变化

未来观察

---

## Trend Report Pages

URL：

```text
/intelligence/trends/[slug]
```

---

Premium可访问。

---

# 十六、 Alert System

Premium监控系统。

---

## Alert Rules

```text
id

user_id

watchlist_id

alert_type

enabled

created_at
```

---

alert_type

```text
trend_spike

funding

partnership

product_launch

regulation

acquisition
```

---

示例：

OpenAI

↓

Product Launch Alert

---

Battery Tech

↓

Trend Spike Alert

---

# 十七、 AI Intelligence Layer

这是整个系统的核心价值层。

---

AI不仅负责：

摘要

分类

标签

---

还负责：

实体识别

趋势发现

趋势评分

智能分析

---

## AI Processing Pipeline

Article

↓

Category

↓

Summary

↓

Why It Matters

↓

Tag Extraction

↓

Entity Extraction

↓

Topic Mapping

↓

Trend Detection

↓

Scoring

↓

Signal

---

# 十八、Entity Extraction

V4开始强制启用。

---

## Company

例如：

```text
OpenAI

Tesla

Nvidia

Anthropic

TSMC
```

---

## Person

例如：

```text
Sam Altman

Elon Musk

Jensen Huang
```

---

## Technology

例如：

```text
LLM

AI Agents

Inference

Battery

Nuclear
```

---

## Country

例如：

```text
USA

China

Japan

EU
```

---

## Funding

例如：

```text
Series A

Series B

IPO
```

---

输出：

Entity Graph

---

# 十九、 AI Analyst Architecture

未来最重要Premium功能。

---

定位：

行业分析师。

---

## 用户输入

例如：

```text
过去90天

AI Agent领域发生了什么？
```

---

## AI执行流程

Query

↓

Signal Retrieval

↓

Trend Retrieval

↓

Entity Retrieval

↓

LLM Analysis

↓

Report Generation

---

输出：

分析报告

---

## 输出内容

Summary

Key Events

Key Companies

Trend Changes

Future Outlook

---

页面：

```text
/intelligence/analyst
```

---

Premium专属。

---

# 二十、 Ranking Engine

TechPulse 的核心竞争力之一。

---

新闻站排序：

发布时间

---

TechPulse排序：

重要性

---

## Score Components

Importance

40%

---

Novelty

20%

---

Trend

20%

---

Recency

20%

---

## Formula

```text
overall_score =
importance × 0.4 +
novelty × 0.2 +
trend × 0.2 +
recency × 0.2
```

---

未来新增：

```text
user_relevance_score
```

---

形成：

Personalized Ranking

---

# 二十一、Feed Architecture

## Global Feed

全站排序。

---

URL：

```text
/
```

---

规则：

overall_score DESC

---

## Following Feed

关注内容。

---

URL：

```text
/following
```

---

数据来源：

user_follows

---

排序：

personalized_score

---

## Trending Feed

趋势内容。

---

URL：

```text
/trending
```

---

排序：

trend_score DESC

---

## Latest Feed

最新内容。

---

URL：

```text
/latest
```

---

排序：

published_at DESC

---

# 二十二、Homepage Architecture（V4）

登录用户首页：

---

Section 1

Following

---

Section 2

For You

---

Section 3

Trending

---

Section 4

Top Signals

---

排序优先级：

```text
Following

↓

For You

↓

Trending

↓

Top Signals
```

---

未登录用户：

Trending

↓

Top Signals

↓

Latest

---

# 二十三、Newsletter Architecture

核心原则：

Website = Product

Newsletter = Distribution

---

## Free Newsletter

Daily Brief

Weekly Roundup

---

作用：

获取用户

培养习惯

增长

---

## Premium Newsletter

AI Intelligence Daily

EV Intelligence Daily

Energy Intelligence Weekly

Semiconductor Intelligence Weekly

Space Intelligence Weekly

---

作用：

召回

提醒

付费价值传递

---

## Personalized Newsletter

输入：

Follow

Watchlist

Interest Graph

---

输出：

Personalized Newsletter

---

未来核心增长功能。

---

# 二十四、Sponsor & Ads Architecture

广告系统不是核心业务。

但必须从V1开始预留。

---

原则：

广告不能破坏用户体验。

广告不能影响排序。

广告不能影响趋势分析。

---

## 广告类型

### Sponsor

推荐形式。

---

例如：

Sponsored by Cursor

Sponsored by Anthropic

Sponsored by Vercel

---

展示位置：

首页

Newsletter

Topic Page

Trend Page

---

## Banner Ads

辅助收入。

---

位置：

HEADER

SIDEBAR_TOP

SIDEBAR_MIDDLE

FEED_INLINE

FOOTER

---

## Newsletter Ads

位置：

TOP

MIDDLE

BOTTOM

---

# 二十五、Sponsor Data Model

## Sponsors

```text
id

name

website

logo_url

active

created_at
```

---

## Campaigns

```text
id

sponsor_id

title

target_type

start_at

end_at

status
```

---

target_type

```text
homepage

newsletter

topic

trend
```

---

## Ad Events

```text
id

campaign_id

user_id

event_type

created_at
```

---

event_type

```text
impression

click
```

---

# 二十六、Analytics Architecture

TechPulse所有功能必须可追踪。

---

禁止：

黑盒系统。

---

必须知道：

用户看什么。

关注什么。

忽略什么。

---

## User Events

```text
id

user_id

event_type

entity_type

entity_id

created_at
```

---

event_type

```text
page_view

signal_click

bookmark

follow

unfollow

newsletter_open

newsletter_click

watchlist_create

alert_click
```

---

# 二十七、Metrics System

## Acquisition

Visitors

Newsletter Subscribers

Signup Rate

---

## Engagement

DAU

WAU

MAU

Retention

Pages Per Session

---

## Intelligence

Trend Report Usage

Watchlist Usage

AI Analyst Usage

---

## Revenue

Premium Conversion

MRR

ARR

Sponsor Revenue

---

# 二十八、SEO Architecture

SEO是冷启动的重要来源。

---

## SEO Objects

Signal

Topic

Trend

Category

---

# Signal Pages

URL

```text
/news/[slug]
```

---

内容：

Title

Summary

Why It Matters

Source Link

Related Signals

---

# Topic Pages

URL

```text
/topic/[slug]
```

---

示例：

OpenAI

Tesla

Nvidia

Anthropic

---

# Trend Pages

URL

```text
/trends/[slug]
```

---

示例：

AI Agents

Battery Tech

Nuclear Energy

Humanoid Robotics

---

# Category Pages

URL

```text
/category/[slug]
```

---

示例：

AI

EV

Energy

Space

---

# 二十九、Structured Data

所有SEO页面必须生成：

JSON-LD

---

支持：

Article

CollectionPage

Breadcrumb

Organization

Website

---

# 三十、Internal Linking

自动生成：

Related Signals

Related Topics

Related Trends

---

目标：

增强SEO。

增强探索能力。

---

# 三十一、API Architecture

V1阶段：

内部API。

---

V3以后：

开放API。

---

# Internal APIs

```text
/api/signals

/api/topics

/api/trends

/api/follows

/api/watchlists

/api/newsletters
```

---

# Premium APIs（Future）

```text
/api/intelligence

/api/reports

/api/analyst
```

---

# Enterprise APIs（Future）

```text
/api/enterprise

/api/company-intelligence

/api/trend-intelligence
```

---

# 三十二、Infrastructure Architecture

## Frontend

Next.js

TypeScript

Tailwind

Shadcn UI

---

部署：

Vercel

---

## Backend

Next.js Route Handlers

Server Actions

---

V1禁止独立Backend服务。

---

## Database

PostgreSQL

Prisma

---

推荐：

Neon

---

## Cache

Redis

---

推荐：

Upstash

---

## Queue

BullMQ

Redis

---

任务：

RSS

AI Processing

Newsletter

Alerts

---

## Object Storage

Cloudflare R2

---

用途：

Log

Assets

Exports

---

# 三十三、System Scaling Strategy

V1目标：

1000用户

---

V2目标：

10000用户

---

V3目标：

100000用户

---

扩容顺序：

Postgres

↓

Redis

↓

Workers

↓

CDN

---

禁止：

过早微服务。

---

# 三十四、Monitoring

必须接入：

PostHog

Sentry

Uptime Monitor

---

监控：

API

Database

Queue

Newsletter

AI Processing

---

# 三十五、Backup Strategy

Database

每日备份

---

Redis

每日快照

---

R2

自动版本控制

---

保留：

30天

---

# 三十六、Security

必须实现：

Authentication

Authorization

Rate Limiting

CSRF Protection

Input Validation

Audit Logs

---

Premium API必须限流。

---

# 三十七、Development Mapping

Architecture 与开发阶段映射。

---

Phase 1

Bootstrap

---

Phase 2

Database

---

Phase 3

Authentication

---

Phase 4

RSS Ingestion

---

Phase 5

AI Pipeline

---

Phase 6

Signal Layer

---

Phase 7

Follow Layer

---

Phase 8

Frontend MVP

---

Phase 9

Newsletter

---

Phase 10

Premium Layer

---

Phase 11

Watchlists

---

Phase 12

Trend Intelligence

---

Phase 13

AI Analyst

---

Phase 14

Advertising

---

Phase 15

SEO

---

Phase 16

Production Launch

---

# 三十八、Architecture Summary

TechPulse V4 架构建立在：

Signal Layer

↓

Follow Layer

↓

Intelligence Layer

三层模型之上。

---

Signal Layer

解决：

发生了什么。

---

Follow Layer

解决：

我关心什么。

---

Intelligence Layer

解决：

未来会发生什么。

---

Website 是产品。

Newsletter 是分发渠道。

---

Premium卖的是：

趋势

监控

分析

洞察

而不是新闻本身。

---

END OF DOCUMENT

TechPulse_Architecture_V4.md
