
Version: 2.0

Status: Production Ready

Purpose:

This document defines how Claude Code, Codex, Cursor Agent and future AI coding agents must implement TechPulse.

This document is the engineering constitution of the project.

---

# Chapter 1

Product Constitution

(Product Laws)

---

## Law 1

TechPulse is NOT a news website.

---

TechPulse is:

AI-Powered Intelligence Platform

---

The product exists to help users discover important signals.

Not consume endless news.

---

## Law 2

Do not store article content permanently.

---

Allowed:

Title

Source

URL

Published Date

Summary

Tags

Scores

Entities

Why It Matters

---

Forbidden:

Full Article

Copied HTML

Copied Images

Republished Content

---

## Law 3

Never compete with publishers.

---

Every signal must link to:

Original Source

---

The platform should generate traffic for publishers.

Not replace them.

---

## Law 4

Do not build social networks.

---

Forbidden:

Comments

Forums

Messaging

Followers

Communities

Reputation Systems

Gamification

---

Allowed:

Bookmark

Share

Important

Not Important

---

## Law 5

Ranking is the product.

---

Aggregation is not the moat.

AI summaries are not the moat.

Ranking is the moat.

---

## Law 6

Personalization is the long-term moat.

---

The system must continuously learn:

What users care about.

What users ignore.

---

# Chapter 2

System Goals

---

Target after 12 months:

50,000 Newsletter Subscribers

1,000 Paid Users

100,000 Monthly Visitors

MRR > $10,000

---

Target after 36 months:

200,000+ Subscribers

Trend Intelligence Platform

Enterprise Intelligence Products

---

# Chapter 3

Technology Stack

---

Frontend

Next.js 15

TypeScript

TailwindCSS

Shadcn UI

TanStack Query

---

Backend

Node.js

Next.js Route Handlers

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

Clerk

---

Payments

Stripe

---

Newsletter

Beehiiv

---

Analytics

PostHog

---

AI

OpenAI

Primary:

GPT-5

Fallback:

GPT-5-mini

---

Infrastructure

Vercel

Neon PostgreSQL

Upstash Redis

Railway Workers

Cloudflare R2

---

# Chapter 4

Architecture

---

Flow:

RSS Sources

↓

Source Fetcher

↓

Deduplication

↓

AI Processing

↓

Signal Generation

↓

Ranking Engine

↓

Database

↓

Website

↓

Newsletter

↓

Analytics

---

Architecture Principles

Simple

Scalable

Cost Efficient

Fast to Ship

---

V1 must remain monolithic.

No microservices.

---

# Chapter 5

Database Model

Core Tables

---

sources

news providers

---

articles

raw metadata

---

signals

AI generated layer

---

users

user accounts

---

user_interests

interest vectors

---

bookmarks

saved signals

---

watchlists

tracked entities

---

newsletter_campaigns

email campaigns

---

advertisements

sponsors and ads

---

ad_stats

ad analytics

---

user_events

behavior tracking

---

topics

OpenAI

Tesla

Nvidia

etc

---

topic_signals

many-to-many mapping

---

trends

AI Agents

Battery Tech

Nuclear Energy

etc

---

trend_signals

many-to-many mapping

---

# Chapter 6

RSS System

---

Fetch Interval

10 minutes

---

Workflow

Fetch

Normalize

Deduplicate

Store

Queue

---

Deduplication Rules

URL uniqueness

SHA256(title)

Semantic similarity

---

Failed feeds

Retry 3 times

Then alert admin

---

# Chapter 7

AI Intelligence Layer

---

Every article must generate:

Category

Summary

Why It Matters

Tags

Entities

Scores

---

Entity Extraction

Required

---

Companies

Tesla

OpenAI

Nvidia

Anthropic

TSMC

---

People

CEO

Founders

Researchers

---

Technologies

LLM

AI Agents

Nuclear

Battery

Inference

---

Countries

USA

China

EU

etc

---

# Chapter 8

Scoring Engine

Importance

40%

Novelty

20%

Trend

20%

Recency

20%

---

Formula

overall_score =  
importance * 0.4 +  
novelty * 0.2 +  
trend * 0.2 +  
recency * 0.2

---

Future

Add:

User Relevance Score

---

# Chapter 9

Personalization

---

Track

Clicks

Bookmarks

Newsletter Opens

Newsletter Clicks

Category Views

Search Queries

---

Generate

Interest Vector

---

Example

AI = 0.9

EV = 0.7

Space = 0.2

---

Personalized Feed

overall_score

interest_boost

---

# Chapter 10

Website Structure

---

/

Homepage

---

/latest

---

/trending

---

/category/[slug]

---

/topic/[slug]

---

/trends/[slug]

---

/news/[slug]

---

/search

---

/settings

---

# Chapter 11

Newsletter System

---

Free

Daily Brief

Top 10 Signals

---

Weekly Roundup

Top 50 Signals

---

Premium

AI Daily

EV Daily

Energy Weekly

Semiconductor Weekly

Space Weekly

---

Future

Personalized Newsletter

---

Growth Features

Referral Program

Subscriber Segmentation

Win-back Campaigns

Sponsor Placement

---

# Chapter 12

Advertising System

---

Ad Slots

HEADER

SIDEBAR_TOP

SIDEBAR_MIDDLE

FEED_INLINE

NEWSLETTER_TOP

NEWSLETTER_MIDDLE

NEWSLETTER_BOTTOM

---

Ad Types

Image

HTML

Sponsor

Newsletter Sponsor

---

Track

Impressions

Clicks

CTR

Revenue

---

# Chapter 13

SEO System

---

Signal Pages

/news/[slug]

---

Topic Pages

/topic/[slug]

---

Trend Pages

/trends/[slug]

---

Category Pages

/category/[slug]

---

Requirements

Metadata

Structured Data

Canonical URLs

Sitemap

RSS Feed

Internal Linking

---

# Chapter 14

Development Phases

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

RSS System

---

Phase 5

AI Pipeline

---

Phase 6

Ranking Engine

---

Phase 7

Frontend MVP

---

Phase 8

Search

---

Phase 9

Newsletter

---

Phase 10

Premium Plans

---

Phase 11

Advertising

---

Phase 12

Personalization

---

Phase 13

Admin Dashboard

---

Phase 14

SEO

---

Phase 15

Performance

---

Phase 16

Production Launch

---

# Chapter 15

Definition of Done

A phase is complete only if:

Code Completed

Tests Passing

Documentation Updated

No Critical Bugs

PHASE_REPORT.md Generated

---

# Chapter 16

Forbidden Actions

Claude Code must NOT:

Redesign Product

Change Business Model

Add Social Features

Store Article Content

Replace Architecture

Introduce New Infrastructure Without Approval

---

# Chapter 17

Final Directive

Read:

1. TechPulse_PRD.md
    
2. TechPulse_ClaudeCode_Guide_V2.md
    

Treat them as source of truth.

Implement phase by phase.

Generate production-ready code only.

Do not redesign the product.

Do not invent new business requirements.