# TechPulse Product Change V4

Version: 4.0

Status: Migration Specification

Purpose:

This document defines the migration from previous TechPulse versions to V4.

It explains:

What changed

Why it changed

How to migrate

What must be updated

What must remain unchanged

This document is intended for:

Claude Code

Codex

Cursor Agent

Engineering Team

---

# 一、变更背景

经过产品评审后发现：

V1/V2设计存在以下问题：

---

问题1

会员价值表达不清晰

---

原设计：

Free

↓

Pro

↓

Intelligence

---

问题：

用户难以理解区别。

转化路径复杂。

---

问题2

Follow被错误归类为付费能力

---

用户无法形成兴趣关系。

影响长期留存。

---

问题3

Newsletter定位错误

---

旧模型：

Newsletter = Product

---

导致：

网站价值下降。

用户粘性下降。

Premium价值模糊。

---

问题4

Premium卖点不明确

---

旧Premium：

更多内容

更多新闻

更多邮件

---

用户感知价值弱。

---

问题5

产品架构缺乏统一模型

---

Signals

Topics

Watchlists

Newsletter

相互独立。

---

缺少统一抽象。

---

# 二、V4核心变化

V4采用：

Signal Layer

↓

Follow Layer

↓

Intelligence Layer

---

作为统一产品模型。

---

# 三、会员体系变更

## 旧体系

```text
Free

Pro

Intelligence

Enterprise
```

---

废弃。

---

## 新体系

```text
Free

Premium

Enterprise(Future)
```

---

原因：

降低复杂度。

提高转化率。

统一价值表达。

---

# 四、Premium重新定义

旧Premium：

卖内容。

---

新Premium：

卖情报。

---

Premium核心价值：

Trend Intelligence

Watchlists

Trend Reports

Trend Alerts

AI Analyst

Premium Newsletter

---

Premium不再售卖：

基础新闻

基础搜索

基础摘要

基础关注

---

这些属于免费能力。

---

# 五、Follow系统迁移

## 旧模型

Follow

≈

Premium

---

废弃。

---

## 新模型

Follow

=

免费能力

---

支持：

Company

Topic

Trend

---

Follow产生：

个性化首页

个性化推荐

个性化Newsletter

兴趣画像

---

# 六、Watchlist重新定义

旧模型：

Watchlist

=

Follow

---

废弃。

---

新模型：

Follow

=

关注

---

Watchlist

=

监控

---

Follow例子：

关注OpenAI

↓

看到相关新闻

---

Watchlist例子：

监控OpenAI

↓

获得：

趋势变化

重大事件

提醒

分析

报告

---

Watchlist属于Premium。

---

# 七、Newsletter重新定义

## 旧模型

Newsletter

=

产品

---

废弃。

---

## 新模型

Website

=

产品

---

Newsletter

=

Distribution Layer

---

Newsletter职责：

提醒

分发

召回

增长

---

Premium价值必须优先存在于网站。

---

# 八、首页结构迁移

## 旧首页

Trending

Top Signals

Latest

---

## 新首页

Following

↓

For You

↓

Trending

↓

Top Signals

↓

Latest

---

原因：

强化个性化。

提高留存。

提高Premium转化。

---

# 九、数据库变更

## 新增表

### user_follows

```text
id

user_id

entity_type

entity_id

created_at
```

---

作用：

Follow Layer

---

### trend_reports

```text
id

trend_id

period

summary

future_outlook

created_at
```

---

作用：

Trend Intelligence

---

### alert_rules

```text
id

user_id

watchlist_id

alert_type

enabled
```

---

作用：

Premium Alerts

---

# 十、权限迁移

## Free新增权限

允许：

Follow Company

Follow Topic

Follow Trend

Personalized Feed

Personalized Newsletter

Bookmarks

Search

---

限制：

20 Follow对象

---

## Premium新增权限

Unlimited Follow

Watchlists

Trend Reports

Trend Alerts

AI Analyst

Premium Newsletters

Historical Intelligence

---

# 十一、页面迁移

## 新增页面

### Following

```text
/following
```

---

显示：

用户关注内容

---

### Watchlists

```text
/watchlists
```

---

Premium

---

### Intelligence

```text
/intelligence
```

---

Premium

---

### Analyst

```text
/intelligence/analyst
```

---

Premium

---

# 十二、API迁移

新增：

```text
GET /api/follows

POST /api/follows

DELETE /api/follows
```

---

新增：

```text
GET /api/watchlists

POST /api/watchlists
```

---

新增：

```text
GET /api/reports

GET /api/reports/:id
```

---

新增：

```text
POST /api/analyst/query
```

---

# 十三、开发顺序调整

旧顺序：

Newsletter

↓

Premium

↓

Watchlists

---

废弃。

---

新顺序：

Signal Layer

↓

Follow Layer

↓

Newsletter

↓

Premium

↓

Watchlists

↓

Trend Intelligence

↓

AI Analyst

---

原因：

先建立用户价值。

再建立付费价值。

---

# 十四、Codex执行要求

Migration Order

---

Step 1

Update Database Schema

---

Step 2

Create user_follows

---

Step 3

Implement Follow APIs

---

Step 4

Implement Following Feed

---

Step 5

Implement Personalized Ranking

---

Step 6

Update Newsletter Generation

---

Step 7

Implement Watchlists

---

Step 8

Implement Trend Reports

---

Step 9

Implement Alerts

---

Step 10

Implement AI Analyst

---

禁止跳步骤。

---

# 十五、兼容性要求

Migration必须：

Backward Compatible

---

不得：

删除Signals

删除Topics

删除Trends

删除Newsletter

---

仅允许：

扩展能力。

---

# 十六、最终目标

V4的目标不是增加功能。

---

V4的目标是：

统一产品模型。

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

所有未来功能必须属于这三层之一。

---

END OF DOCUMENT

TechPulse_Product_Change_V4.md
