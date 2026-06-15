# Phase 15 — Performance

> Goal: Optimize application performance with caching, indexing, and monitoring.

---

## Dependencies

- Phase 14 (SEO)
- All previous phases

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | Redis Caching | Cache hot queries |
| 2 | Database Indexes | Optimize query performance |
| 3 | CDN | Static asset delivery |
| 4 | Monitoring | PostHog + error tracking |
| 5 | Performance Audit | Core Web Vitals pass |

---

## Technical Specifications

### Redis Caching Strategy

| Key Pattern | TTL | Description |
|-------------|-----|-------------|
| `feed:homepage` | 5 min | Top 50 signals |
| `feed:latest` | 2 min | Latest signals |
| `feed:trending` | 5 min | Trending signals |
| `feed:category:{slug}` | 5 min | Category feed |
| `topic:{slug}` | 10 min | Topic page data |
| `trend:{slug}` | 10 min | Trend page data |
| `stats:signals_total` | 30 min | Total signal count |
| `stats:signals_today` | 10 min | Today's signal count |
| `search:autocomplete:{q}` | 1 hour | Search suggestions |

### Cache Invalidation

```typescript
// Invalidate on new signal creation:
await redis.del("feed:homepage");
await redis.del("feed:latest");
await redis.del("feed:trending");
await redis.del(`feed:category:${signal.category}`);

// Invalidate on topic/trend update:
await redis.del(`topic:${topic.slug}`);
await redis.del(`trend:${trend.slug}`);
```

### Database Index Audit

Ensure these indexes exist and are used:

```sql
-- Signals (most queried table)
CREATE INDEX idx_signals_overall_score ON signals(overall_score DESC);
CREATE INDEX idx_signals_category_score ON signals(category, overall_score DESC);
CREATE INDEX idx_signals_created_at ON signals(created_at DESC);
CREATE INDEX idx_signals_slug ON signals(slug);

-- Articles
CREATE INDEX idx_articles_status ON articles(status);
CREATE INDEX idx_articles_source_id ON articles(source_id);
CREATE INDEX idx_articles_url ON articles(url);

-- User Events
CREATE INDEX idx_events_user_id ON user_events(user_id);
CREATE INDEX idx_events_user_type ON user_events(user_id, event_type);
CREATE INDEX idx_events_created_at ON user_events(created_at);

-- Bookmarks
CREATE INDEX idx_bookmarks_user_id ON bookmarks(user_id);

-- Topic/Trend Signals
CREATE INDEX idx_topic_signals_topic_id ON topic_signals(topic_id);
CREATE INDEX idx_trend_signals_trend_id ON trend_signals(trend_id);

-- Ad Impressions
CREATE INDEX idx_ad_impressions_ad_id ON ad_impressions(ad_id);
CREATE INDEX idx_ad_impressions_created_at ON ad_impressions(created_at);
```

### Query Performance Targets

| Query | Target | Strategy |
|-------|--------|----------|
| Homepage feed | < 50ms | Redis cache |
| Signal page | < 100ms | Redis cache |
| Topic page | < 100ms | Redis cache |
| Search | < 200ms | GIN index |
| Category feed | < 100ms | Redis cache |
| Admin dashboard | < 500ms | Direct query |

### CDN Configuration

```
# Vercel Edge Network (automatic)
# Static assets: /_next/static/* → Edge cache
# API responses: Cache-Control headers
# Image optimization: next/image with CDN
```

### PostHog Events

```typescript
// Track key metrics:
posthog.capture("signal_viewed", { signal_id, category, score });
posthog.capture("signal_clicked", { signal_id, source });
posthog.capture("bookmark_added", { signal_id });
posthog.capture("search_performed", { query, results_count });
posthog.capture("newsletter_subscribed", { type });
posthog.capture("plan_upgraded", { from_plan, to_plan });
```

### Performance Monitoring

```typescript
// Track Core Web Vitals via PostHog:
// - LCP (Largest Contentful Paint)
// - FID (First Input Delay)
// - CLS (Cumulative Layout Shift)
// - TTFB (Time to First Byte)
```

---

## Tasks

- [ ] Audit all Redis cache keys
- [ ] Implement cache read/write for feed queries
- [ ] Implement cache invalidation
- [ ] Add cache to signal page
- [ ] Add cache to topic page
- [ ] Add cache to trend page
- [ ] Verify all database indexes exist
- [ ] Run EXPLAIN ANALYZE on key queries
- [ ] Optimize slow queries
- [ ] Configure Vercel CDN caching
- [ ] Set up PostHog tracking
- [ ] Add Core Web Vitals monitoring
- [ ] Run Lighthouse audit
- [ ] Fix any performance issues
- [ ] Test with simulated load (100 concurrent users)
- [ ] Verify cache hit rate > 80%
- [ ] Document performance benchmarks

---

## Acceptance Criteria

- [ ] Homepage loads in < 1 second
- [ ] Signal page loads in < 1 second
- [ ] Search results in < 200ms
- [ ] Redis cache hit rate > 80%
- [ ] No N+1 queries
- [ ] All indexes created and used
- [ ] Lighthouse score > 90
- [ ] Core Web Vitals pass
- [ ] PostHog events tracking correctly
- [ ] Error monitoring active
- [ ] No memory leaks detected

---

## Output

Optimized TechPulse with sub-second page loads and comprehensive monitoring.
