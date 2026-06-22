# TechPulse ClaudeCode Guide V4

Version: 4.0

Status: Engineering Constitution

Purpose:

This document defines how AI Coding Agents must implement TechPulse.

It is the execution guide for:

Claude Code

Codex

Cursor Agent

Gemini CLI

Future AI Coding Agents

---

# Chapter 1

Project Constitution

(Product Laws)

---

## Law 1

TechPulse is NOT a news website.

---

TechPulse is:

AI-Powered Signal Discovery Platform

---

The system exists to:

Help users discover important signals.

Not consume endless news.

---

## Law 2

Never compete with publishers.

---

All signals must link to:

Original Source

---

The platform generates traffic for publishers.

It does not replace publishers.

---

## Law 3

Never store article content.

---

Allowed:

Title

URL

Summary

Tags

Entities

Scores

Why It Matters

---

Forbidden:

Full Article

Original HTML

Copied Content

Republished Content

---

## Law 4

Do not build social networks.

---

Forbidden:

Comments

Forums

Followers

Messaging

Communities

Reputation Systems

Gamification

---

Allowed:

Bookmark

Follow

Share

Watchlist

---

## Law 5

Ranking is the moat.

---

News aggregation is not the moat.

AI summaries are not the moat.

Ranking is the moat.

---

## Law 6

Personalization is a core feature.

---

All architecture decisions must support:

Follow System

Interest Graph

Personalized Feed

Personalized Newsletter

---

## Law 7

Premium sells intelligence.

---

Premium does NOT sell:

News

RSS

Summaries

---

Premium sells:

Trends

Monitoring

Analysis

Insights

---

# Chapter 2

Product Architecture

The entire product is built around:

Signal Layer

↓

Follow Layer

↓

Intelligence Layer

---

All features must belong to one layer.

---

# Chapter 3

Signal Layer

Purpose:

Know what happened.

---

Includes:

Signals

Categories

Topics

Search

Bookmarks

Why It Matters

---

Rules:

Accessible to all users.

No paywall.

---

# Chapter 4

Follow Layer

Purpose:

Know what matters to me.

---

Includes:

Follow Company

Follow Topic

Follow Trend

Personalized Feed

Personalized Newsletter

Interest Graph

---

Rules:

Free Feature

Must not be Premium-only.

---

Follow Limits:

Free

20

Premium

Unlimited

---

# Chapter 5

Intelligence Layer

Purpose:

Know what may happen next.

---

Premium Layer

---

Includes:

Advanced Watchlists

Trend Reports

Trend Alerts

AI Analyst

Premium Newsletters

Historical Intelligence

---

All intelligence features require Premium.

---

# Chapter 6

Technology Stack

Frontend

Next.js 15

TypeScript

TailwindCSS

Shadcn UI

TanStack Query

---

Backend

Next.js Route Handlers

Server Actions

---

Database

PostgreSQL

Prisma

---

Queue

Redis

BullMQ

---

Authentication

Supabase Auth

---

Payments

Paddle

---

Newsletter

Beehiiv

---

Analytics

PostHog

---

Monitoring

Sentry

---

Hosting

Vercel

---

Object Storage

Cloudflare R2

---

# Chapter 7

Database Rules

AI agents must NOT redesign database architecture.

---

Required Core Models:

Source

Article

Signal

Topic

Trend

User

UserFollow

Bookmark

Watchlist

TrendReport

AlertRule

NewsletterCampaign

Sponsor

AdEvent

UserEvent

---

AI agents must use Prisma.

---

Database migrations must be incremental.

---

Never perform destructive migrations automatically.

---

# Chapter 8

Follow System Rules

Follow is a core product feature.

---

Supported Entities:

Company

Topic

Trend

---

Example:

OpenAI

Tesla

Nvidia

AI Agents

Battery Tech

---

Follow must generate:

Personalized Homepage

Personalized Feed

Personalized Newsletter

Interest Signals

---

AI agents must not place Follow behind Premium.

---

# Chapter 9

Watchlist Rules

Watchlist is NOT Follow.

---

Follow

=

Interest

---

Watchlist

=

Monitoring

---

Watchlists support:

Company

Topic

Trend

Keyword

---

Watchlists generate:

Alerts

Reports

Trend Analysis

---

Premium only.

---

# Chapter 10

API Design Rules

---

All APIs must be:

RESTful

Typed

Versionable

---

Current Version:

v1

---

Route Pattern:

```text
/api/*
```

---

Examples:

```text
/api/signals

/api/topics

/api/trends

/api/follows

/api/watchlists

/api/newsletters
```

---

Rules:

No GraphQL in V1.

No RPC-style naming.

No nested resource explosion.

---

# Chapter 11

Signal API Rules

Purpose:

Signal Discovery

---

Required APIs:

```text
GET /api/signals

GET /api/signals/:id

GET /api/signals/trending

GET /api/signals/latest
```

---

Response must include:

```text
title

summary

why_it_matters

source

url

score

topics

trends
```

---

Never expose:

raw article content

---

# Chapter 12

Topic Rules

Topics are SEO assets.

Topics are personalization assets.

---

Examples:

```text
OpenAI

Tesla

Nvidia

Anthropic

SpaceX
```

---

Required Pages:

```text
/topic/[slug]
```

---

Required APIs:

```text
GET /api/topics

GET /api/topics/:slug
```

---

# Chapter 13

Trend Rules

Trend is a first-class entity.

---

Examples:

```text
AI Agents

Battery Tech

Inference

Nuclear Energy

Humanoid Robotics
```

---

Required Pages:

```text
/trends/[slug]
```

---

Required APIs:

```text
GET /api/trends

GET /api/trends/:slug
```

---

Trend data must be generated from:

Signals

Entities

Historical Trends

---

# Chapter 14

Ranking Rules

Ranking is a moat.

AI agents must never replace ranking logic.

---

Default Formula:

```text
overall_score =
importance * 0.4 +
novelty * 0.2 +
trend * 0.2 +
recency * 0.2
```

---

Future Formula:

```text
personalized_score =
overall_score +
interest_boost
```

---

Importance carries highest weight.

---

Chronological feeds are secondary.

---

# Chapter 15

AI Pipeline Rules

AI outputs must be deterministic.

---

Every signal must generate:

Category

Summary

Why It Matters

Tags

Entities

Scores

---

Required JSON Output:

```json
{
  "summary": "",
  "why_it_matters": [],
  "category": "",
  "tags": [],
  "entities": [],
  "scores": {}
}
```

---

AI output must be validated before persistence.

---

Invalid outputs must be retried.

---

# Chapter 16

Entity Extraction Rules

Required Entity Types:

---

Company

```text
OpenAI

Tesla

Nvidia

Anthropic
```

---

Person

```text
Sam Altman

Elon Musk

Jensen Huang
```

---

Technology

```text
LLM

AI Agents

Battery

Nuclear
```

---

Country

```text
USA

China

EU
```

---

Funding

```text
Series A

Series B

IPO
```

---

Entities are required.

Never optional.

---

# Chapter 17

Trend Detection Rules

Trend detection is mandatory.

---

Every signal must map to:

0..N Topics

0..N Trends

---

Examples:

Signal

↓

OpenAI launches Agent SDK

↓

Topic:

OpenAI

↓

Trend:

AI Agents

---

Trend Scores must update automatically.

---

# Chapter 18

Newsletter Rules

Newsletter is NOT the product.

Newsletter is distribution.

---

Free Newsletters:

Daily Brief

Weekly Roundup

---

Premium Newsletters:

AI Intelligence Daily

EV Intelligence Daily

Energy Intelligence Weekly

Semiconductor Intelligence Weekly

Space Intelligence Weekly

---

Rules:

All newsletters link back to platform pages.

Never make newsletter the primary content destination.

---

# Chapter 19

Personalized Newsletter Rules

Inputs:

User Follows

Interest Graph

Bookmarks

Watchlists

---

Outputs:

Ranked Signal List

Trend Highlights

Topic Highlights

---

Personalization must happen server-side.

---

# Chapter 20

Premium Rules

Premium must provide:

Intelligence

Monitoring

Analysis

Insights

---

Premium must NOT provide:

Basic Signals

Basic Search

Basic Follow

Basic Newsletter

---

These belong to Free tier.

---

# Chapter 21

Watchlist Rules

Premium Feature.

---

Watchlist supports:

Company

Topic

Trend

Keyword

---

Watchlist may generate:

Alerts

Reports

Monitoring Dashboards

---

Watchlist is an Intelligence Layer feature.

---

# Chapter 22

UI/UX Rules

---

TechPulse is not a portal website.

TechPulse is not a content farm.

TechPulse is not a media homepage.

---

The interface must optimize for:

Signal Discovery

↓

Focus

↓

Speed

---

Avoid:

Visual noise

Heavy animations

Complex navigation

Information overload

---

Design Principles:

Clean

Fast

Minimal

Professional

Data-driven

---

# Chapter 23

Homepage Rules

Homepage is the most important page.

---

Logged-In Homepage Structure:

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

Section 5

Latest

---

Priority:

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

Anonymous Homepage:

Trending

↓

Top Signals

↓

Latest

---

No social feed design.

No infinite doom scrolling.

---

# Chapter 24

Signal Page Rules

URL:

```text id="v9n0jr"
/news/[slug]
```

---

Signal Page Must Include:

Title

Summary

Why It Matters

Source

Published Date

Topics

Trends

Related Signals

---

Must Include:

Read Original Source

Button

---

Never display:

Copied Article Content

---

# Chapter 25

Topic Page Rules

URL:

```text id="fr3yk8"
/topic/[slug]
```

---

Examples:

OpenAI

Tesla

Nvidia

Anthropic

---

Must Include:

Overview

Related Signals

Related Trends

Follower Count

Recent Activity

---

Topic Pages are:

SEO Assets

Personalization Assets

---

# Chapter 26

Trend Page Rules

URL:

```text id="lr8j5o"
/trends/[slug]
```

---

Examples:

AI Agents

Battery Tech

Nuclear Energy

Humanoid Robotics

---

Must Include:

Trend Score

Trend History

Key Signals

Key Companies

Trend Summary

---

Trend Pages are Premium Conversion Assets.

---

# Chapter 27

Premium UI Rules

Premium value must be visible.

---

Examples:

Trend Reports

AI Analyst

Watchlists

Trend Alerts

---

Premium pages should demonstrate value.

---

Do not hide all value behind a paywall.

---

Show preview.

Then upgrade.

---

# Chapter 28

Newsletter UI Rules

Newsletter Signup must exist:

Homepage

Topic Page

Trend Page

Footer

---

Newsletter CTA must be visible.

---

Primary Goal:

Build Subscriber Base

---

# Chapter 29

SEO Rules

SEO is required.

---

Every public page must include:

Title

Description

Open Graph

Twitter Card

Canonical URL

Structured Data

---

Required SEO Pages:

Signal

Topic

Trend

Category

---

Generate:

sitemap.xml

robots.txt

RSS Feed

---

# Chapter 30

Internal Linking Rules

Every page must connect to:

Related Signals

Related Topics

Related Trends

---

Purpose:

SEO

Discovery

Retention

---

# Chapter 31

Sponsor Rules

Sponsors must never affect ranking.

---

Forbidden:

Sponsored Score Boost

Sponsored Trend Boost

Sponsored Feed Placement

---

Allowed:

Sponsor Slots

Newsletter Sponsors

Trend Sponsors

Topic Sponsors

---

Sponsor content must be clearly labeled.

---

# Chapter 32

Advertising Rules

Advertising is secondary revenue.

---

Do not optimize for:

Page Views

Ad Density

Clickbait

---

Optimize for:

User Trust

Retention

Subscription Growth

---

Maximum Ad Locations:

Homepage

Sidebar

Newsletter

Topic Page

Trend Page

---

# Chapter 33

Analytics Rules

All meaningful actions must be tracked.

---

Required Events:

page_view

signal_click

bookmark

follow

unfollow

newsletter_signup

newsletter_open

newsletter_click

watchlist_create

premium_upgrade

alert_click

analyst_query

---

Use:

PostHog

---

# Chapter 34

Security Rules

Authentication:

Supabase Auth

---

Authorization:

Role-Based

---

Roles:

anonymous

user

premium

admin

---

Required:

Rate Limiting

Input Validation

Audit Logs

CSRF Protection

Secure Cookies

---

# Chapter 35

Performance Rules

Homepage:

< 1 second

---

Signal Page:

< 1 second

---

API:

< 300ms average

---

Search:

< 500ms average

---

Use:

Caching

Indexes

Redis

CDN

---

# Chapter 36

Development Phases

AI Coding Agents must follow phases.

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

Premium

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

AI agents must not skip phases.

---

# Chapter 37

Definition of Done

A phase is complete only if:

Code Completed

Tests Passing

Documentation Updated

No Critical Bugs

Migration Generated

PHASE_REPORT.md Generated

---

Otherwise:

Phase Not Complete

---

# Chapter 38

Required Deliverables

After every phase:

Generate:

```text id="s7x90i"
PHASE_REPORT.md
```

---

Contents:

Completed Work

Files Added

Files Modified

Database Changes

Tests

Known Issues

Next Phase

---

# Chapter 39

Forbidden Actions

AI Coding Agents MUST NOT:

---

Redesign Product

---

Change Membership Model

---

Store Article Content

---

Create Social Features

---

Replace Architecture

---

Introduce Microservices

---

Change Database Structure Without Approval

---

Remove Follow Layer

---

Move Follow Behind Premium

---

Move Intelligence Into Free Tier

---

Make Newsletter Primary Product

---

Ignore Product Constitution

---

# Chapter 40

Final Directive

Read Documents In Order:

1. TechPulse_PRD_V4.md

2. TechPulse_Architecture_V4.md

3. TechPulse_ClaudeCode_Guide_V4.md

---

Treat these documents as source of truth.

---

Implement phase by phase.

---

Generate production-ready code only.

---

Do not redesign the product.

---

Do not invent new business requirements.

---

Do not introduce speculative features.

---

Follow the Product Constitution.

---

# End of Document

TechPulse_ClaudeCode_Guide_V4.md

