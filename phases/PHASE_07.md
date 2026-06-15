# Phase 7 — Frontend MVP

> Goal: Build the core website pages with signal display, navigation, and responsive design.

---

## Dependencies

- Phase 3 (Authentication)
- Phase 6 (Ranking Engine)

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | Layout | Header, sidebar, footer |
| 2 | Homepage | Top signals feed |
| 3 | Latest Page | Chronological feed |
| 4 | Trending Page | Trend-ranked feed |
| 5 | Category Pages | Per-category feeds |
| 6 | Signal Pages | Individual signal detail |
| 7 | Topic Pages | Topic entity pages |
| 8 | Trend Pages | Trend entity pages |
| 9 | Search Page | Basic search interface |
| 10 | Settings Page | User preferences |
| 11 | Responsive Design | Mobile-first |

---

## Technical Specifications

### Component Architecture

```
src/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Homepage
│   ├── latest/page.tsx         # Latest feed
│   ├── trending/page.tsx       # Trending feed
│   ├── category/[slug]/page.tsx
│   ├── topic/[slug]/page.tsx
│   ├── trends/[slug]/page.tsx
│   ├── news/[slug]/page.tsx
│   ├── search/page.tsx
│   ├── settings/page.tsx
│   ├── bookmarks/page.tsx
│   └── api/
├── components/
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── Footer.tsx
│   ├── signal/
│   │   ├── SignalCard.tsx
│   │   ├── SignalDetail.tsx
│   │   ├── SignalList.tsx
│   │   └── ScoreBadge.tsx
│   ├── feed/
│   │   ├── FeedTabs.tsx
│   │   └── FeedPagination.tsx
│   ├── topic/
│   │   ├── TopicCard.tsx
│   │   └── TopicGrid.tsx
│   └── ui/                     # Shadcn components
├── lib/
│   ├── queries/                # TanStack Query hooks
│   │   ├── useSignals.ts
│   │   ├── useTopics.ts
│   │   └── useTrends.ts
│   └── api/                    # API client helpers
└── types/
    └── index.ts
```

### Page Specifications

**Homepage (`/`):**
- Feed tabs: Top | Latest | Trending
- Signal cards with: title, summary, why_it_matters, score badge, source, time
- Sidebar: categories, trending topics
- Infinite scroll or pagination

**Signal Page (`/news/[slug]`):**
- Title, source, published date
- Summary (100–150 words)
- Why It Matters (3–5 bullets)
- Tags
- Related signals
- "Read Original" button → external link
- No article content displayed

**Topic Page (`/topic/[slug]`):**
- Topic name, description
- Signal count
- Latest signals for this topic
- Subscribe button (Pro+)

**Category Page (`/category/[slug]`):**
- Category name
- Signal count
- Top signals in category

### UI Design

**Color Scheme:**
- Primary: Deep blue (#1a1a2e)
- Accent: Electric blue (#4361ee)
- Background: Near-white (#fafafa)
- Cards: White with subtle shadow

**Typography:**
- Headings: Inter Bold
- Body: Inter Regular
- Monospace: JetBrains Mono (scores)

**Signal Card Layout:**
```
┌─────────────────────────────────────┐
│ [Category Badge]  [Score: 87]       │
│                                      │
│ Article Title Here                   │
│                                      │
│ Summary text (2-3 lines)            │
│                                      │
│ Why It Matters:                      │
│ • Point 1                           │
│ • Point 2                           │
│ • Point 3                           │
│                                      │
│ [Source] · 2 hours ago              │
│ [Tag1] [Tag2] [Tag3]               │
└─────────────────────────────────────┘
```

### API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/signals` | GET | List signals with filters |
| `/api/signals/[slug]` | GET | Get single signal |
| `/api/topics` | GET | List topics |
| `/api/topics/[slug]` | GET | Get topic with signals |
| `/api/trends` | GET | List trends |
| `/api/trends/[slug]` | GET | Get trend with signals |
| `/api/categories` | GET | List categories |
| `/api/search` | GET | Search signals |
| `/api/search/autocomplete` | GET | Search suggestions |
| `/api/bookmarks` | GET/POST | List or add bookmarks |
| `/api/bookmarks/[signalId]` | DELETE | Remove bookmark |
| `/api/watchlist` | GET/POST | List or add watchlist items |
| `/api/watchlist/[id]` | DELETE | Remove watchlist item |
| `/api/settings` | GET/PATCH | User settings |
| `/api/newsletter/subscribe` | POST | Subscribe to newsletter |
| `/api/ads` | GET | Get ad for slot |
| `/api/ads/track` | POST | Track impression |
| `/api/ads/click/[adId]` | GET | Track click + redirect |

---

## Tasks

- [ ] Create root layout with header/sidebar/footer
- [ ] Implement responsive navigation
- [ ] Create signal card component
- [ ] Create signal list component
- [ ] Create score badge component
- [ ] Implement homepage with feed tabs
- [ ] Implement latest page
- [ ] Implement trending page
- [ ] Implement category pages
- [ ] Implement signal detail page
- [ ] Implement topic pages
- [ ] Implement trend pages
- [ ] Implement search page
- [ ] Create API routes for all endpoints
- [ ] Integrate TanStack Query for data fetching
- [ ] Add infinite scroll / pagination
- [ ] Implement loading states
- [ ] Implement error states
- [ ] Test responsive design (mobile/tablet/desktop)
- [ ] Verify all pages render correctly

---

## Acceptance Criteria

- [ ] All pages render without errors
- [ ] Signal cards show correct data
- [ ] Feed tabs switch correctly
- [ ] Category filtering works
- [ ] Signal detail page shows full metadata
- [ ] Topic pages list related signals
- [ ] Trend pages list related signals
- [ ] Search returns relevant results
- [ ] Responsive on mobile (320px+)
- [ ] Responsive on tablet (768px+)
- [ ] Responsive on desktop (1024px+)
- [ ] Loading states for async data
- [ ] Error states for failed requests
- [ ] External links open in new tab

---

## Output

Fully functional TechPulse website with all core pages and responsive design.
