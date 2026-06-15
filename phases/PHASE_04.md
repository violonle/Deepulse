# Phase 4 — RSS System

> Goal: Build RSS fetching, normalization, deduplication, and article storage pipeline.

---

## Dependencies

- Phase 2 (Database)

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | RSS Fetcher | BullMQ worker fetching RSS feeds |
| 2 | Feed Parser | Normalize RSS/Atom to article format |
| 3 | Deduplication | URL + SHA256(title) dedup |
| 4 | Article Storage | Write articles to PostgreSQL |
| 5 | Fetch Logs | Log all fetch attempts |
| 6 | Retry Logic | 3 retries with backoff |

---

## Technical Specifications

### Queue Configuration

```typescript
// BullMQ queue: rss-fetch
// Worker: src/workers/rss-fetch.worker.ts
// Schedule: every 10 minutes (cron: "*/10 * * * *")
```

### RSS Fetch Flow

```
1. Query sources WHERE active = true
2. For each source:
   a. Fetch RSS feed (timeout: 10s)
   b. Parse RSS/Atom XML
   c. For each item:
      - Check URL uniqueness (articles.url)
      - Check content_hash (SHA256(title))
      - If new: insert into articles (status: pending)
      - Update source.last_fetched_at
   d. Log fetch result to rss_fetch_logs
3. On failure: retry up to 3 times with exponential backoff
4. After 3 failures: log error, alert admin
```

### Feed Parser

```typescript
// Normalize any RSS/Atom feed to:
interface ParsedArticle {
  title: string;
  url: string;
  publishedAt: Date;
  sourceId: string;
}
```

### Deduplication Rules

| Rule | Method | Description |
|------|--------|-------------|
| URL uniqueness | DB unique constraint | Same URL = duplicate |
| Content hash | SHA256(title) | Similar titles = duplicate |
| Semantic similarity | Future (Phase 5) | Near-identical articles |

### Error Handling

| Error | Action |
|-------|--------|
| Network timeout | Retry 3x, then log failure |
| Invalid XML | Log failure, skip feed |
| Rate limited | Back off 5 minutes |
| Source disabled | Skip, log warning |

### Database Operations

```sql
-- Insert new article
INSERT INTO articles (source_id, title, url, published_at, content_hash, status)
VALUES (?, ?, ?, ?, SHA256(?), 'pending')
ON CONFLICT (url) DO NOTHING;

-- Log fetch
INSERT INTO rss_fetch_logs (source_id, status, articles_found, articles_new, duration_ms)
VALUES (?, ?, ?, ?, ?);
```

---

## Tasks

- [ ] Install RSS parser library (`rss-parser`)
- [ ] Install BullMQ + Redis connection
- [ ] Create RSS fetch queue
- [ ] Create RSS fetch worker
- [ ] Implement feed fetching with timeout
- [ ] Implement RSS/Atom normalization
- [ ] Implement URL deduplication
- [ ] Implement SHA256(title) deduplication
- [ ] Insert articles with status=pending
- [ ] Log fetch results to rss_fetch_logs
- [ ] Implement retry logic (3 attempts)
- [ ] Implement exponential backoff
- [ ] Add admin alert on persistent failure
- [ ] Test with 10 real RSS sources
- [ ] Verify articles appear in database
- [ ] Verify deduplication works

---

## Acceptance Criteria

- [ ] RSS feeds fetched every 10 minutes
- [ ] Articles stored with correct metadata
- [ ] Duplicate URLs rejected
- [ ] Duplicate titles (same hash) rejected
- [ ] Fetch logs recorded for every attempt
- [ ] Failed feeds retried 3 times
- [ ] 3+ consecutive failures trigger admin alert
- [ ] 100+ articles collected after 24 hours

---

## Output

Automated RSS fetching pipeline collecting articles from 20+ sources into PostgreSQL.
