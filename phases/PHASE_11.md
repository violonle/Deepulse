# Phase 11 — Advertising

> Goal: Build ad management system with placement, tracking, and analytics.

---

## Dependencies

- Phase 7 (Frontend MVP)

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | Ad Management API | CRUD for advertisements |
| 2 | Ad Serving | Display ads in designated slots |
| 3 | Impression Tracking | Track ad views |
| 4 | Click Tracking | Track ad clicks |
| 5 | Ad Analytics | Impressions, clicks, CTR, revenue |
| 6 | Slot Rotation | Rotate multiple ads per slot |

---

## Technical Specifications

### Ad Slots

| Slot | Location | Display |
|------|----------|---------|
| `HEADER` | Top of page | Banner (728x90) |
| `SIDEBAR_TOP` | Sidebar top | Rectangle (300x250) |
| `SIDEBAR_MIDDLE` | Sidebar middle | Rectangle (300x250) |
| `FEED_INLINE` | Between signal cards | Native card |
| `NEWSLETTER_TOP` | Newsletter header | HTML block |
| `NEWSLETTER_MIDDLE` | Newsletter body | HTML block |
| `NEWSLETTER_BOTTOM` | Newsletter footer | HTML block |

### Ad Types

| Type | Format | Description |
|------|--------|-------------|
| `image` | Image + link | Standard banner |
| `html` | Raw HTML | Custom designed ad |
| `sponsor` | Card format | Sponsor card (looks native) |
| `newsletter_sponsor` | HTML in email | Newsletter inline sponsor |

### Ad Serving API

```
GET /api/ads?slot=HEADER

Response:
{
  "ad": {
    "id": "xxx",
    "type": "image",
    "title": "Sponsored by Cursor",
    "image_url": "https://...",
    "target_url": "https://cursor.sh",
    "sponsor_name": "Cursor"
  }
}
```

### Impression Tracking

```
POST /api/ads/track
{
  "ad_id": "xxx",
  "type": "impression",
  "page_url": "/homepage"
}
```

### Click Tracking

```
GET /api/ads/click/{ad_id}
→ Increment clicks count
→ Redirect to target_url
```

### Ad Display Component

```tsx
// src/components/ad/AdBanner.tsx
// Fetches ad for slot, renders based on type
// Tracks impression on mount
// Wraps click in tracking redirect
```

### Analytics Query

```sql
-- Ad performance
SELECT
  a.id,
  a.title,
  a.slot,
  COUNT(CASE WHEN ai.clicked = true THEN 1 END) as clicks,
  COUNT(*) as impressions,
  ROUND(COUNT(CASE WHEN ai.clicked THEN 1 END)::numeric / COUNT(*) * 100, 2) as ctr,
  a.revenue
FROM advertisements a
LEFT JOIN ad_impressions ai ON a.id = ai.ad_id
WHERE ai.created_at >= $1 AND ai.created_at < $2
GROUP BY a.id
ORDER BY impressions DESC;
```

---

## Tasks

- [ ] Create ad management API (CRUD)
- [ ] Create ad serving API endpoint
- [ ] Create impression tracking endpoint
- [ ] Create click tracking endpoint with redirect
- [ ] Create AdBanner component
- [ ] Add ad slots to homepage layout
- [ ] Add ad slots to sidebar
- [ ] Add ad slot in feed (between signals)
- [ ] Add ad slots to newsletter template
- [ ] Implement slot rotation logic
- [ ] Create admin ad management UI
- [ ] Create ad analytics dashboard
- [ ] Track impressions on component mount
- [ ] Track clicks via redirect
- [ ] Calculate CTR in analytics
- [ ] Test ad display in all slots
- [ ] Test impression tracking
- [ ] Test click tracking + redirect

---

## Acceptance Criteria

- [ ] Ads display in all 7 slots
- [ ] Impression tracking counts correctly
- [ ] Click tracking counts and redirects correctly
- [ ] CTR calculated correctly
- [ ] Admin can create/edit/pause/delete ads
- [ ] Expired ads not displayed
- [ ] Slot rotation works for multiple ads
- [ ] Newsletter ads render in email
- [ ] Ad analytics dashboard shows metrics
- [ ] No ad blocking for free users

---

## Output

Complete advertising system with placement, tracking, and analytics.
