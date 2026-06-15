# TechPulse Claude Code Guide

版本：1.0

状态：Development Specification

适用对象：

- Claude Code
    
- Codex
    
- Cursor Agent
    
- Windsurf Agent
    

---

# 一、项目目标

## 1.1 项目定义

TechPulse 是一个 AI 驱动的信息发现平台。

核心目标：

帮助用户从海量科技新闻中发现最重要的信息信号。

覆盖领域：

- AI
    
- EV
    
- Energy
    
- Climate Tech
    
- Robotics
    
- Semiconductors
    
- Space
    

---

## 1.2 项目边界

TechPulse 不是：

新闻网站

内容农场

媒体平台

论坛

社区

---

TechPulse 是：

AI Intelligence Platform

---

## 1.3 开发原则

开发过程中：

不得修改产品定位。

不得增加复杂社交功能。

不得引入与PRD冲突的新需求。

---

所有开发均以：

TechPulse_PRD.md

为最高优先级。

---

# 二、总体技术架构

## 2.1 技术栈

Frontend

Next.js 15

TypeScript

TailwindCSS

Shadcn UI

---

Backend

Next.js Route Handlers

Node.js

---

Database

PostgreSQL

Prisma ORM

---

Queue

Redis

BullMQ

---

Authentication

Clerk

---

Billing

Stripe

---

Newsletter

Beehiiv

---

AI

OpenAI

GPT系列模型

---

Hosting

Vercel

Railway

Neon PostgreSQL

Upstash Redis

---

## 2.2 架构原则

优先简单。

优先稳定。

优先低成本。

优先快速迭代。

---

不要过早微服务化。

V1保持：

Monolith Architecture。

---

# 三、系统架构

整体流程：

RSS Sources

↓

Crawler

↓

Deduplication

↓

AI Pipeline

↓

Ranking Engine

↓

Database

↓

Website

↓

Newsletter

---

## 3.1 RSS Sources

新闻来源包括：

媒体RSS

企业博客

研究机构

行业网站

---

目标：

初期100个高质量信源。

后期500个。

---

## 3.2 Crawler

职责：

抓取新闻。

解析RSS。

存储元数据。

---

抓取频率：

每10分钟。

---

失败重试：

最多3次。

---

## 3.3 Deduplication

目标：

消除重复新闻。

---

方法：

URL唯一性检查

标题Hash

语义相似度

---

重复内容：

不进入AI Pipeline。

---

## 3.4 AI Pipeline

核心模块。

负责：

分类

摘要

标签

评分

Why It Matters

---

输出：

Signal Object

---

## 3.5 Ranking Engine

负责：

重要性排序。

---

不是按时间排序。

---

输入：

Signal

---

输出：

Overall Score

---

## 3.6 Newsletter Engine

负责：

生成每日邮件。

生成每周邮件。

生成高级邮件。

---

通过Beehiiv发送。

---

# 四、数据库设计

## 4.1 核心原则

禁止保存：

原始文章全文。

---

允许保存：

标题

来源

链接

时间

摘要

标签

评分

---

原因：

降低版权风险。

---

## 4.2 Sources

字段：

id

name

rss_url

homepage_url

language

country

active

created_at

updated_at

---

## 4.3 Articles

字段：

id

source_id

title

url

published_at

content_hash

status

created_at

---

status：

pending

processed

failed

---

## 4.4 Signals

字段：

id

article_id

summary

why_it_matters

category

tags

importance_score

novelty_score

trend_score

recency_score

overall_score

created_at

---

## 4.5 Users

字段：

id

email

name

plan

created_at

---

plan：

free

pro

intelligence

---

## 4.6 User Interests

字段：

id

user_id

interest

weight

updated_at

---

例如：

AI

0.8

EV

0.5

Space

0.2

---

## 4.7 Bookmarks

字段：

id

user_id

signal_id

created_at

---

## 4.8 Watchlists

字段：

id

user_id

keyword

type

created_at

---

type：

company

topic

keyword

---

## 4.9 Advertisements

字段：

id

slot

type

title

image_url

target_url

start_date

end_date

active

---

## 4.10 Newsletter Campaigns

字段：

id

name

type

status

scheduled_at

sent_at

# 五、AI Pipeline 设计

AI Pipeline 是 TechPulse 的核心。

如果 RSS 是原材料。

那么 AI Pipeline 就是工厂。

---

## 5.1 Pipeline 流程

Article

↓

Category Classification

↓

Summary Generation

↓

Why It Matters

↓

Tag Extraction

↓

Scoring

↓

Signal

---

最终生成：

Signal Object

---

## 5.2 Category Classification

每篇新闻必须属于一个主分类。

分类包括：

AI

EV

Energy

Climate Tech

Robotics

Semiconductors

Space

---

示例：

OpenAI 发布新模型

↓

AI

---

Tesla 电池技术升级

↓

EV

---

TSMC 新制程

↓

Semiconductors

---

## 5.3 Summary Generation

目标：

帮助用户30秒内理解新闻。

---

长度：

100~150词

---

要求：

客观

准确

简洁

不复制原文

---

输出：

Summary

---

## 5.4 Why It Matters

这是最重要模块。

---

目标：

解释：

为什么值得关注。

---

输出格式：

3~5条Bullet Points

---

示例：

Tesla电池合作

↓

Why It Matters

• 可能降低电池成本

• 提升欧洲供应链稳定性

• 增强市场竞争力

---

用户真正关心的是：

影响。

不是新闻本身。

---

## 5.5 Tag Extraction

生成：

3~10个标签

---

例如：

OpenAI

GPT

AI Agents

LLM

Inference

---

用于：

Topic Page

搜索

推荐

SEO

---

# 六、评分系统

## 6.1 Importance Score

范围：

0~100

---

评价：

行业影响程度

---

例如：

OpenAI发布GPT-6

95

---

创业公司博客更新

20

---

## 6.2 Novelty Score

范围：

0~100

---

评价：

信息新颖程度

---

例如：

首次发布

90+

---

重复报道

20以下

---

## 6.3 Trend Score

范围：

0~100

---

评价：

与当前热点关联程度

---

例如：

AI Agent

AI Infra

Nuclear

Battery

---

热点越高：

Trend越高

---

## 6.4 Recency Score

范围：

0~100

---

根据发布时间计算。

---

24小时内：

最高

---

7天以上：

快速衰减

---

## 6.5 Overall Score

公式：

overall_score =

importance × 0.4

novelty × 0.2

trend × 0.2

recency × 0.2

---

用于：

首页排序

分类页排序

Newsletter排序

---

# 七、Feed系统

## 7.1 Homepage Feed

首页显示：

Top Signals

---

规则：

overall_score DESC

---

数量：

Top 50

---

## 7.2 Trending Feed

显示：

当前热点

---

规则：

trend_score DESC

---

## 7.3 Latest Feed

显示：

最新内容

---

规则：

published_at DESC

---

## 7.4 Category Feed

示例：

/category/ai

/category/ev

---

规则：

category过滤

overall_score排序

---

# 八、Personalization系统

## 8.1 目标

不同用户看到不同首页。

---

## 8.2 数据来源

点击

收藏

搜索

阅读记录

Newsletter点击

---

## 8.3 用户兴趣向量

示例：

AI = 0.9

EV = 0.7

Space = 0.2

---

## 8.4 个性化排序

最终排序：

overall_score

interest_weight

---

结果：

用户看到更相关内容。

---

# 九、Watchlist系统

仅限付费用户。

---

## 9.1 Company Watchlist

用户关注：

Tesla

OpenAI

Nvidia

Anthropic

SpaceX

---

系统自动推送更新。

---

## 9.2 Keyword Watchlist

用户关注：

AI Agents

Battery

Nuclear

Inference

Robotics

---

自动监控相关新闻。

---

## 9.3 Topic Watchlist

关注：

AI

EV

Semiconductors

等主题。

---

# 十、Newsletter系统

## 10.1 Free Newsletter

Daily Brief

每天一次

---

内容：

Top 10 Signals

---

发送时间：

美国东部时间

上午8点

---

## 10.2 Weekly Roundup

每周一次

---

内容：

本周Top 50

热门趋势

热门公司

---

## 10.3 Premium Newsletter

AI Daily

EV Daily

Energy Weekly

Semiconductor Weekly

Space Weekly

---

特点：

更精准

更个性化

更多内容

---

## 10.4 Personalized Newsletter

未来核心功能。

---

用户关注：

Tesla

OpenAI

Nvidia

---

系统自动生成：

专属邮件。

---

# 十一、广告系统

## 11.1 广告原则

广告不能影响阅读体验。

---

优先：

Sponsor

而不是：

Banner Flood

---

## 11.2 广告位

HEADER

SIDEBAR_TOP

SIDEBAR_MIDDLE

FEED_INLINE

NEWSLETTER_TOP

NEWSLETTER_MIDDLE

NEWSLETTER_BOTTOM

---

## 11.3 广告类型

Image

HTML

Sponsor Card

Newsletter Sponsor

---

## 11.4 数据统计

Impressions

Clicks

CTR

Revenue

---

# 十二、SEO架构

SEO是长期增长引擎。

---

## 12.1 Signal Pages

/news/[slug]

---

每条新闻一个页面。

---

包含：

Summary

Why It Matters

Tags

Source

---

## 12.2 Topic Pages

/topic/openai

/topic/tesla

/topic/nvidia

---

自动生成。

---

## 12.3 Trend Pages

/trends/ai-agents

/trends/battery-tech

/trends/nuclear-energy

---

自动生成。

---

## 12.4 Category Pages

/category/ai

/category/ev

/category/space

---

## 12.5 Sitemap

自动生成。

每日更新。

---

## 12.6 Structured Data

Schema.org

Article

CollectionPage

Breadcrumb

---

提升Google收录。

# 十三、会员系统

## 13.1 Free Plan

价格：

免费

---

功能：

浏览网站

分类浏览

Signal Pages

Daily Newsletter

Weekly Newsletter

基础搜索

有限收藏

广告展示

---

目标：

获取用户

获取邮箱

培养阅读习惯

---

## 13.2 Pro Plan

价格：

9美元/月

99美元/年

---

功能：

无广告

无限收藏

个性化首页

个性化Newsletter

高级搜索

历史数据访问

Watchlist

---

目标：

科技从业者

创业者

投资爱好者

---

## 13.3 Intelligence Plan

价格：

29美元/月

299美元/年

---

功能：

全部Pro功能

公司监控

关键词监控

趋势监控

行业报告

高级Newsletter

Intelligence Reports

---

目标：

VC

分析师

研究员

咨询顾问

企业战略部门

---

# 十四、Admin后台

## 14.1 Source Management

管理：

RSS源

---

功能：

新增

编辑

删除

启停

测试RSS

---

## 14.2 Article Management

查看：

原始抓取结果

---

状态：

Pending

Processed

Failed

---

支持：

重新处理

重新抓取

---

## 14.3 Signal Management

查看：

AI生成结果

---

支持：

重新生成

人工调整分类

人工调整标签

---

## 14.4 User Management

查看：

用户

订阅状态

会员等级

活跃度

---

## 14.5 Advertisement Management

创建广告

编辑广告

暂停广告

结束广告

---

查看：

CTR

展示量

点击量

收入

---

## 14.6 Newsletter Management

查看：

发送记录

打开率

点击率

退订率

---

# 十五、Analytics系统

## 核心指标

### 流量

PV

UV

DAU

MAU

---

### Newsletter

Subscribers

Open Rate

CTR

Unsubscribe Rate

---

### Membership

Free Users

Pro Users

Intelligence Users

MRR

ARR

---

### Revenue

Ads Revenue

Sponsor Revenue

Subscription Revenue

---

# 十六、开发阶段

Claude Code必须严格按阶段开发。

禁止跳阶段。

禁止提前开发未来功能。

---

## Phase 1

Project Bootstrap

---

目标：

初始化项目。

---

内容：

Next.js

TypeScript

Tailwind

Shadcn

ESLint

Prettier

CI/CD

---

验收标准：

项目可运行。

---

## Phase 2

Database

---

目标：

建立数据库。

---

内容：

Prisma

PostgreSQL

Migration

Seed

---

验收标准：

所有表创建成功。

---

## Phase 3

Authentication

---

目标：

用户体系。

---

内容：

Clerk

登录

注册

权限

---

验收标准：

用户可登录。

---

## Phase 4

RSS System

---

目标：

新闻抓取。

---

内容：

RSS

Fetcher

Deduplication

---

验收标准：

新闻自动进入数据库。

---

## Phase 5

AI Pipeline

---

目标：

生成Signal。

---

内容：

Summary

Why It Matters

Tags

Scores

---

验收标准：

Signal自动生成。

---

## Phase 6

Ranking Engine

---

目标：

智能排序。

---

内容：

Importance

Novelty

Trend

Recency

---

验收标准：

首页排序正确。

---

## Phase 7

Frontend MVP

---

页面：

Homepage

Category

Signal

Topic

Trend

---

验收标准：

前台可用。

---

## Phase 8

Search

---

目标：

内容搜索。

---

验收标准：

搜索可用。

---

## Phase 9

Newsletter

---

目标：

邮件系统。

---

内容：

Beehiiv

Daily Brief

Weekly Roundup

---

验收标准：

邮件自动发送。

---

## Phase 10

Premium

---

目标：

付费体系。

---

内容：

Stripe

Pro

Intelligence

---

验收标准：

付费功能生效。

---

## Phase 11

Advertising

---

目标：

广告系统。

---

内容：

广告位

Sponsor

统计

---

验收标准：

广告正常展示。

---

## Phase 12

Personalization

---

目标：

个性化推荐。

---

内容：

兴趣向量

推荐算法

Watchlist

---

验收标准：

用户看到不同Feed。

---

## Phase 13

Admin Dashboard

---

目标：

后台管理。

---

验收标准：

后台可运营。

---

## Phase 14

SEO

---

目标：

搜索引擎增长。

---

内容：

Metadata

Structured Data

Sitemap

RSS

---

验收标准：

Google可收录。

---

## Phase 15

Performance

---

目标：

性能优化。

---

内容：

Redis

Caching

Indexing

---

目标：

首页加载 < 1秒

---

## Phase 16

Production Launch

---

内容：

监控

日志

备份

安全审计

---

验收标准：

可正式上线。

---

# 十七、Claude Code执行规则

## Rule 1

不得修改PRD。

---

## Rule 2

不得引入新业务逻辑。

---

## Rule 3

严格按照开发阶段执行。

---

## Rule 4

每完成一个Phase：

必须生成：

PHASE_REPORT.md

---

内容：

完成内容

新增文件

测试情况

已知问题

下一步计划

---

## Rule 5

任何数据库变更：

必须生成Migration。

---

## Rule 6

所有核心业务逻辑：

必须有测试。

---

## Rule 7

不得永久保存原始文章。

---

仅允许保存：

标题

来源

URL

摘要

标签

评分

---

# 十八、Definition of Done

一个Phase完成必须满足：

代码完成

测试通过

文档完成

无严重Bug

PHASE_REPORT生成

---

否则：

禁止进入下一阶段。

---

# 十九、上线标准

满足以下条件方可上线：

RSS稳定运行7天

AI生成成功率 > 95%

Newsletter正常发送

Stripe支付正常

广告系统正常

SEO页面正常

监控系统正常

---

# 二十、最终目标

TechPulse不是新闻网站。

---

TechPulse不是媒体平台。

---

TechPulse是：

面向AI、EV、能源与科技行业的信息发现平台。

---

平台价值来自：

AI排序

AI摘要

Why It Matters

个性化推荐

趋势发现

---

最终帮助用户：

更快发现重要信息

更早发现行业趋势

更有效建立认知优势

---

# 给Claude Code的最终指令

Read TechPulse_PRD.md first.

Treat the PRD as the source of truth.

Follow this guide strictly.

Implement phase by phase.

Do not redesign the product.

Do not introduce new business requirements.

Generate production-ready code only.