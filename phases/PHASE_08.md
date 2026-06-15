# Phase 8 — Search

> Goal: Implement full-text search across signals with filters and ranking.

---

## Dependencies

- Phase 7 (Frontend MVP)

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | Search API | Full-text search endpoint |
| 2 | Search UI | Search bar with results |
| 3 | Filters | Category, date range, score range |
| 4 | Autocomplete | Suggestion dropdown |

---

## Technical Specifications

### Search Implementation

**V1: PostgreSQL Full-Text Search**

```sql
-- Add search vector column to signals
ALTER TABLE signals ADD COLUMN search_vector tsvector;

-- Create GIN index
CREATE INDEX idx_signals_search ON signals USING GIN(search_vector);

-- Populate search vector
UPDATE signals SET search_vector =
  to_tsvector('english', coalesce(summary, '') || ' ' || coalesce(tags::text, ''));

-- Search query
SELECT s.*, ts_rank(s.search_vector, query) as rank
FROM signals s, plainto_tsquery('english', $1) query
WHERE s.search_vector @@ query
ORDER BY rank DESC, s.overall_score DESC
LIMIT 20;
```

### Search API

```
GET /api/search?q=tesla+battery&category=ev&from=2024-01-01&to=2024-12-31&minScore=50

Response:
{
  "signals": [...],
  "total": 142,
  "page": 1,
  "pageSize": 20
}
```

### Filters

| Filter | Type | Description |
|--------|------|-------------|
| `q` | string | Search query |
| `category` | enum | Filter by category |
| `from` | date | Start date |
| `to` | date | End date |
| `minScore` | number | Minimum overall_score |
| `sortBy` | enum | relevance / score / date |
| `page` | number | Pagination page |
| `pageSize` | number | Results per page (default 20) |

### Search UI

```
┌─────────────────────────────────────────────┐
│ 🔍 Search signals...                        │
├─────────────────────────────────────────────┤
│ Filters: [Category ▾] [Date Range] [Score]  │
├─────────────────────────────────────────────┤
│ Results (142 found):                         │
│                                              │
│ ┌─────────────────────────────────────────┐ │
│ │ [AI] Tesla announces new battery... 87  │ │
│ │ Summary...                               │ │
│ │ [battery] [tesla] [ev] · 2 hours ago    │ │
│ └─────────────────────────────────────────┘ │
│                                              │
│ ┌─────────────────────────────────────────┐ │
│ │ [EV] BYD surpasses Tesla...          82 │ │
│ │ ...                                      │ │
│ └─────────────────────────────────────────┘ │
│                                              │
│ [1] [2] [3] ... [8]                         │
└─────────────────────────────────────────────┘
```

### Autocomplete

```typescript
// On typing (debounced 300ms):
GET /api/search/autocomplete?q=tess

Response:
{
  "suggestions": [
    { "type": "topic", "name": "Tesla", "slug": "tesla" },
    { "type": "tag", "name": "Tesla Battery" },
    { "type": "query", "name": "tesla layoffs" }
  ]
}
```

---

## Tasks

- [ ] Add search_vector column to signals
- [ ] Create GIN index for full-text search
- [ ] Populate search_vector for existing signals
- [ ] Add search_vector update trigger for new signals
- [ ] Create search API endpoint
- [ ] Implement query parsing
- [ ] Implement category filter
- [ ] Implement date range filter
- [ ] Implement score filter
- [ ] Implement sorting (relevance/score/date)
- [ ] Implement pagination
- [ ] Create search page UI
- [ ] Create search bar component
- [ ] Create filter controls
- [ ] Create results list
- [ ] Implement autocomplete endpoint
- [ ] Implement autocomplete UI
- [ ] Add search analytics tracking
- [ ] Test search accuracy
- [ ] Test filter combinations

---

## Acceptance Criteria

- [ ] Search returns relevant results for text queries
- [ ] Category filter works
- [ ] Date range filter works
- [ ] Score filter works
- [ ] Sorting works (relevance, score, date)
- [ ] Pagination works
- [ ] Autocomplete shows suggestions
- [ ] Search page responsive on all devices
- [ ] Search results link to signal pages
- [ ] Empty state for no results
- [ ] Loading state during search

---

## Output

Full-text search with filters, autocomplete, and responsive UI.
