# Phase 2 — Database

> Goal: Define complete database schema with Prisma, run migrations, seed initial data.

---

## Dependencies

- Phase 1 (Project Bootstrap)

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | Prisma Schema | All 20+ tables with relations, indexes, enums |
| 2 | Migration | Initial migration applied |
| 3 | Seed Script | Seed sources, topics, trends |
| 4 | Prisma Client | Typed client ready for use |

---

## Technical Specifications

### Tables to Create

**Core Business:**
- `sources` — RSS news providers
- `articles` — raw article metadata
- `signals` — AI-generated signal layer
- `topics` — topic entities (OpenAI, Tesla, etc.)
- `topic_signals` — topic ↔ signal mapping
- `trends` — trend entities (AI Agents, Battery Tech, etc.)
- `trend_signals` — trend ↔ signal mapping

**User System:**
- `users` — user accounts (Clerk ID)
- `user_subscriptions` — Stripe subscription records
- `user_interests` — interest vectors per user
- `bookmarks` — saved signals
- `watchlists` — tracked entities/keywords
- `user_events` — behavior tracking

**Newsletter:**
- `newsletters` — newsletter campaign records
- `newsletter_subscribers` — subscriber list

**Advertising:**
- `advertisements` — ad records
- `ad_impressions` — impression tracking

**Logs:**
- `rss_fetch_logs` — RSS fetch history
- `ai_pipeline_logs` — AI processing history
- `error_logs` — system errors

**Admin:**
- `admin_users` — admin roles

### Enums to Create

```
ArticleStatus    { pending, processed, failed }
SignalCategory   { ai, ev, energy, climate_tech, robotics, semiconductors, space }
UserPlan         { free, pro, intelligence }
AdSlot           { HEADER, SIDEBAR_TOP, SIDEBAR_MIDDLE, FEED_INLINE,
                   NEWSLETTER_TOP, NEWSLETTER_MIDDLE, NEWSLETTER_BOTTOM }
AdType           { image, html, sponsor, newsletter_sponsor }
AdStatus         { draft, active, paused, ended }
NewsletterType   { daily_brief, weekly_roundup, ai_daily, ev_daily,
                   energy_weekly, semiconductor_weekly, space_weekly, personalized }
NewsletterStatus { draft, scheduled, sending, sent, failed }
WatchlistType    { company, topic, keyword }
UserEventType    { page_view, signal_click, bookmark_add, bookmark_remove,
                   newsletter_open, newsletter_click, category_view,
                   search_query, topic_subscribe, topic_unsubscribe }
FetchStatus      { success, failed, timeout }
AIProcessingStatus { pending, processing, completed, failed }
```

### Seed Data

**Sources (initial 20):**

| Name | RSS URL | Country |
|------|---------|---------|
| TechCrunch | https://techcrunch.com/feed/ | US |
| The Verge | https://www.theverge.com/rss/index.xml | US |
| Ars Technica | https://feeds.arstechnica.com/arstechnica/index | US |
| Hacker News (Best) | https://hnrss.org/best | US |
| Reuters Tech | https://www.reuters.com/arc/outboundfeeds/rss/ | US |
| Bloomberg Tech | https://feeds.bloomberg.com/technology/news.rss | US |
| MIT Tech Review | https://www.technologyreview.com/feed/ | US |
| Wired | https://www.wired.com/feed/rss | US |
| Electrek | https://electrek.co/feed/ | US |
| CleanTechnica | https://cleantechnica.com/feed/ | US |
| SpaceNews | https://spacenews.com/feed/ | US |
| SemiAnalysis | https://semianalysis.com/feed/ | US |
| OpenAI Blog | https://openai.com/blog/rss.xml | US |
| Anthropic News | https://www.anthropic.com/rss.xml | US |
| Tesla Blog | https://www.tesla.com/blog/feed | US |
| Nvidia Blog | https://blogs.nvidia.com/feed/ | US |
| IEEE Spectrum | https://spectrum.ieee.org/feeds/feed.rss | US |
| Nature | https://www.nature.com/nature.rss | UK |
| 36Kr | https://36kr.com/feed | CN |
| AI News | https://www.artificialintelligence-news.com/feed/ | UK |

**Topics (initial 30):**

| Name | Slug | Category |
|------|------|----------|
| OpenAI | openai | ai |
| Anthropic | anthropic | ai |
| Google Gemini | google-gemini | ai |
| Meta AI | meta-ai | ai |
| AI Agents | ai-agents | ai |
| LLM Infrastructure | llm-infrastructure | ai |
| Tesla | tesla | ev |
| BYD | byd | ev |
| Rivian | rivian | ev |
| Battery Tech | battery-tech | ev |
| Charging Network | charging-network | ev |
| Solar Energy | solar-energy | energy |
| Wind Energy | wind-energy | energy |
| Nuclear Energy | nuclear-energy | energy |
| Energy Storage | energy-storage | energy |
| Smart Grid | smart-grid | energy |
| Carbon Capture | carbon-capture | climate_tech |
| Climate Finance | climate-finance | climate_tech |
| Industrial Robots | industrial-robots | robotics |
| Humanoid Robots | humanoid-robots | robotics |
| Nvidia | nvidia | semiconductors |
| AMD | amd | semiconductors |
| TSMC | tsmc | semiconductors |
| Intel | intel | semiconductors |
| ASML | asml | semiconductors |
| SpaceX | spacex | space |
| Rocket Lab | rocket-lab | space |
| Blue Origin | blue-origin | space |
| Satellite Tech | satellite-tech | space |
| Launch Systems | launch-systems | space |

**Trends (initial 10):**

| Name | Slug | Category |
|------|------|----------|
| AI Agents | ai-agents | ai |
| LLM Scaling | llm-scaling | ai |
| Robotaxis | robotaxis | ev |
| Solid State Batteries | solid-state-batteries | ev |
| Small Modular Reactors | small-modular-reactors | energy |
| Grid-Scale Storage | grid-scale-storage | energy |
| Carbon Markets | carbon-markets | climate_tech |
| Humanoid Robotics | humanoid-robotics | robotics |
| AI Chips | ai-chips | semiconductors |
| Reusable Rockets | reusable-rockets | space |

---

## Tasks

- [ ] Write complete Prisma schema (`prisma/schema.prisma`)
- [ ] Define all enums
- [ ] Define all models with fields, types, constraints
- [ ] Define all relations with cascade rules
- [ ] Define all indexes
- [ ] Run `npx prisma migrate dev --name init`
- [ ] Verify migration applies cleanly
- [ ] Write seed script (`prisma/seed.ts`)
- [ ] Seed 20 sources
- [ ] Seed 30 topics
- [ ] Seed 10 trends
- [ ] Verify `npx prisma db seed` runs
- [ ] Verify Prisma client generates without errors

---

## Acceptance Criteria

- [ ] `npx prisma migrate status` shows all migrations applied
- [ ] All 20+ tables exist in database
- [ ] All enums created
- [ ] All indexes created
- [ ] Seed data populated
- [ ] `npx prisma studio` shows correct data
- [ ] Prisma client generates with zero type errors

---

## Output

Fully migrated database with schema, indexes, and seed data ready for application code.
