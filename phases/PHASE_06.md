# Phase 6 — Ranking Engine

> Goal: Build the scoring and ranking system that orders signals by importance.

---

## Dependencies

- Phase 5 (AI Pipeline)

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | Score Calculator | Compute overall_score from dimensions |
| 2 | Ranking Queries | Optimized queries for feed ordering |
| 3 | Score Recalculation | Periodic re-scoring of existing signals |
| 4 | Cache Layer | Redis cache for hot ranking queries |

---

## Technical Specifications

### Scoring Formula

```
overall_score = importance × 0.4 + novelty × 0.2 + trend × 0.2 + recency × 0.2
```

### Recency Decay Function

```typescript
function calculateRecencyScore(publishedAt: Date): number {
  const hoursSincePublish = (Date.now() - publishedAt.getTime()) / (1000 * 60 * 60);

  if (hoursSincePublish <= 24) return 100;
  if (hoursSincePublish <= 72) return 100 - ((hoursSincePublish - 24) / 48) * 30;
  if (hoursSincePublish <= 168) return 70 - ((hoursSincePublish - 72) / 96) * 30;
  if (hoursSincePublish <= 336) return 40 - ((hoursSincePublish - 168) / 168) * 20;
  return 10;
}
```

### Ranking Queries

```sql
-- Homepage Feed (Top 50)
SELECT s.*, a.title, a.url, src.name as source_name
FROM signals s
JOIN articles a ON s.article_id = a.id
JOIN sources src ON a.source_id = src.id
ORDER BY s.overall_score DESC
LIMIT 50;

-- Category Feed
SELECT s.*, a.title, a.url, src.name as source_name
FROM signals s
JOIN articles a ON s.article_id = a.id
JOIN sources src ON a.source_id = src.id
WHERE s.category = $1
ORDER BY s.overall_score DESC
LIMIT 50;

-- Trending Feed
SELECT s.*, a.title, a.url, src.name as source_name
FROM signals s
JOIN articles a ON s.article_id = a.id
JOIN sources src ON a.source_id = src.id
ORDER BY s.trend_score DESC, s.created_at DESC
LIMIT 50;

-- Latest Feed
SELECT s.*, a.title, a.url, src.name as source_name
FROM signals s
JOIN articles a ON s.article_id = a.id
JOIN sources src ON a.source_id = src.id
ORDER BY s.created_at DESC
LIMIT 50;
```

### Redis Cache Strategy

| Key Pattern | TTL | Description |
|-------------|-----|-------------|
| `feed:homepage` | 5 min | Homepage top 50 |
| `feed:trending` | 5 min | Trending top 50 |
| `feed:latest` | 2 min | Latest signals |
| `feed:category:{slug}` | 5 min | Category feed |
| `stats:signal_count` | 10 min | Total signal count |

### Periodic Re-scoring

```typescript
// Recency scores decay over time
// Cron: every 30 minutes
// Update recency_score and overall_score for all signals from last 30 days
```

---

## Tasks

- [ ] Implement recency decay function
- [ ] Implement overall_score calculation
- [ ] Create ranking query helpers
- [ ] Implement homepage feed query (Top 50)
- [ ] Implement category feed query
- [ ] Implement trending feed query
- [ ] Implement latest feed query
- [ ] Set up Redis cache connection
- [ ] Implement cache read/write for feeds
- [ ] Implement cache invalidation
- [ ] Create periodic re-scoring worker
- [ ] Test ranking order is correct
- [ ] Test cache hit/miss behavior
- [ ] Benchmark query performance

---

## Acceptance Criteria

- [ ] Signals ordered by overall_score correctly
- [ ] Recency decay works (older signals score lower)
- [ ] Category filtering works
- [ ] Trending order correct (by trend_score)
- [ ] Cache reduces DB queries on repeat visits
- [ ] Cache invalidates on new signal creation
- [ ] Re-scoring updates existing signals
- [ ] Query response time < 100ms (cached)

---

## Output

Ranking engine producing correctly ordered signal feeds with caching.
