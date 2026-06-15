# Phase 12 — Personalization

> Goal: Build personalized feed and newsletter based on user behavior and interests.

---

## Dependencies

- Phase 7 (Frontend MVP)
- Phase 10 (Premium Plans)

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | Event Tracking | Capture user behavior events |
| 2 | Interest Calculator | Compute interest vectors from behavior |
| 3 | Personalized Feed | Feed ordered by interest boost |
| 4 | Personalized Newsletter | Newsletter filtered by interests |
| 5 | Topic Subscriptions | User follows topics |
| 6 | Watchlist | Pro+ tracked entities |

---

## Technical Specifications

### Event Tracking

```typescript
// Track these events to user_events table:
// - page_view: user views a page
// - signal_click: user clicks a signal
// - bookmark_add: user bookmarks a signal
// - bookmark_remove: user removes bookmark
// - newsletter_open: user opens newsletter
// - newsletter_click: user clicks newsletter link
// - category_view: user views category page
// - search_query: user searches
// - topic_subscribe: user follows a topic
// - topic_unsubscribe: user unfollows a topic
```

### Interest Vector Calculation

```typescript
// Calculate interest weights from user_events (last 30 days):
async function calculateInterestVector(userId: string) {
  const events = await prisma.userEvent.findMany({
    where: { userId, createdAt: { gte: thirtyDaysAgo } },
    include: { signal: true },
  });

  const scores: Record<string, number> = {};

  for (const event of events) {
    const category = event.signal?.category;
    if (!category) continue;

    // Weight by event type
    const weight = {
      signal_click: 1.0,
      bookmark_add: 2.0,
      category_view: 0.5,
      search_query: 0.8,
      newsletter_click: 0.7,
    }[event.eventType] ?? 0.3;

    scores[category] = (scores[category] ?? 0) + weight;
  }

  // Normalize to 0–1 range
  const maxScore = Math.max(...Object.values(scores), 1);
  const normalized = Object.fromEntries(
    Object.entries(scores).map(([k, v]) => [k, v / maxScore])
  );

  // Upsert to user_interests
  for (const [category, weight] of Object.entries(normalized)) {
    await prisma.userInterest.upsert({
      where: { userId_category: { userId, category } },
      update: { weight, source: 'implicit' },
      create: { userId, category, weight, source: 'implicit' },
    });
  }
}
```

### Personalized Feed

```typescript
// Personalized score = overall_score + interest_boost
// interest_boost = user_interests.weight for signal.category * 20

async function getPersonalizedFeed(userId: string, limit = 50) {
  const interests = await prisma.userInterest.findMany({
    where: { userId },
  });

  const interestMap = Object.fromEntries(
    interests.map(i => [i.category, i.weight])
  );

  const signals = await prisma.signal.findMany({
    orderBy: { overallScore: 'desc' },
    take: 200, // fetch more, then re-rank
  });

  return signals
    .map(s => ({
      ...s,
      personalizedScore: s.overallScore + (interestMap[s.category] ?? 0) * 20,
    }))
    .sort((a, b) => b.personalizedScore - a.personalizedScore)
    .slice(0, limit);
}
```

### Topic Subscription

```typescript
// Pro+ users can follow topics
// Followed topics appear first in feed
// Signals from followed topics get +15 score boost

// Route: POST /api/topics/[slug]/follow
// Route: DELETE /api/topics/[slug]/follow
```

### Watchlist (Pro+)

```typescript
// Users can add keywords/companies to watchlist
// System matches new signals against watchlist
// Matched signals trigger email notification

// Route: POST /api/watchlist
// Body: { type: "company", keyword: "Tesla" }

// Matching logic:
// - Exact entity match: signal.entities.companies.includes(keyword)
// - Tag match: signal.tags.includes(keyword)
// - Title match: signal.title.toLowerCase().includes(keyword.toLowerCase())
```

### Cron: Interest Recalculation

```typescript
// BullMQ queue: interest-calculate
// Schedule: daily at 3am
// Recalculate interest vectors for all active users
```

---

## Tasks

- [ ] Implement event tracking API endpoint
- [ ] Create event tracking client function
- [ ] Add event tracking to signal clicks
- [ ] Add event tracking to bookmarks
- [ ] Add event tracking to category views
- [ ] Add event tracking to search queries
- [ ] Implement interest vector calculation
- [ ] Set up daily interest recalculation cron
- [ ] Implement personalized feed query
- [ ] Add personalized feed tab to homepage (Pro+)
- [ ] Implement topic subscription API
- [ ] Add follow/unfollow buttons to topic pages
- [ ] Implement watchlist API (Pro+)
- [ ] Add watchlist page UI
- [ ] Implement watchlist signal matching
- [ ] Add watchlist email notifications
- [ ] Integrate personalized newsletter
- [ ] Test interest calculation
- [ ] Test personalized feed ordering
- [ ] Test topic follow/unfollow
- [ ] Test watchlist matching

---

## Acceptance Criteria

- [ ] User events tracked correctly
- [ ] Interest vectors calculated from behavior
- [ ] Personalized feed shows relevant signals first
- [ ] Topic follow/unfollow works
- [ ] Watchlist matches new signals
- [ ] Watchlist notifications sent via email
- [ ] Personalized newsletter filtered by interests
- [ ] Interest recalculation runs daily
- [ ] Free users see default feed
- [ ] Pro+ users see personalized feed
- [ ] Intelligence users see watchlist features

---

## Output

Personalized experience with interest-based feed, topic subscriptions, and watchlist monitoring.
