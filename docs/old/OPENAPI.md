# TechPulse OpenAPI Specification

> Version: 1.0  
> Base URL: `https://techpulse.io`

---

## Overview

TechPulse REST API. All responses are JSON.

### Authentication

```
Authorization: Bearer <clerk_session_token>
```

Public endpoints (no auth required):
- `GET /api/signals`
- `GET /api/signals/[slug]`
- `GET /api/topics`
- `GET /api/topics/[slug]`
- `GET /api/trends`
- `GET /api/trends/[slug]`
- `GET /api/categories`
- `GET /api/search`
- `GET /api/ads`

Protected endpoints (auth required):
- `POST /api/bookmarks`
- `DELETE /api/bookmarks/[signalId]`
- `GET /api/bookmarks`
- `POST /api/watchlist`
- `DELETE /api/watchlist/[id]`
- `GET /api/watchlist`
- `GET /api/settings`
- `PATCH /api/settings`

Admin endpoints (admin role required):
- All `/api/admin/*` routes

---

## Signals

### List Signals

```
GET /api/signals
```

**Query Parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `category` | string | — | Filter by category |
| `sort` | string | `score` | `score` \| `latest` \| `trending` |
| `page` | number | `1` | Page number |
| `limit` | number | `20` | Results per page (max 50) |

**Response:**

```json
{
  "signals": [
    {
      "id": "uuid",
      "slug": "tesla-battery-partnership-2024",
      "title": "Tesla announces new battery partnership",
      "summary": "Tesla has announced a strategic partnership...",
      "whyItMatters": {
        "points": [
          "Could reduce battery costs by 15-20%",
          "Strengthens European supply chain",
          "May impact competitors' strategies"
        ]
      },
      "tags": ["Tesla", "Battery", "Supply Chain"],
      "category": "ev",
      "overallScore": 87,
      "importanceScore": 90,
      "noveltyScore": 85,
      "trendScore": 80,
      "recencyScore": 95,
      "source": {
        "id": "uuid",
        "name": "TechCrunch"
      },
      "originalUrl": "https://techcrunch.com/...",
      "publishedAt": "2024-01-15T10:00:00Z",
      "viewCount": 1234,
      "createdAt": "2024-01-15T10:05:00Z"
    }
  ],
  "total": 12847,
  "page": 1,
  "limit": 20,
  "hasMore": true
}
```

---

### Get Signal by Slug

```
GET /api/signals/[slug]
```

**Response:**

```json
{
  "id": "uuid",
  "slug": "tesla-battery-partnership-2024",
  "title": "Tesla announces new battery partnership",
  "summary": "Tesla has announced...",
  "whyItMatters": {
    "points": ["...", "...", "..."]
  },
  "tags": ["Tesla", "Battery"],
  "entities": {
    "companies": ["Tesla", "Panasonic"],
    "people": ["Elon Musk"],
    "technologies": ["Battery", "LFP"],
    "countries": ["US", "EU"]
  },
  "category": "ev",
  "overallScore": 87,
  "importanceScore": 90,
  "noveltyScore": 85,
  "trendScore": 80,
  "recencyScore": 95,
  "source": {
    "id": "uuid",
    "name": "TechCrunch",
    "homepageUrl": "https://techcrunch.com"
  },
  "originalUrl": "https://techcrunch.com/...",
  "publishedAt": "2024-01-15T10:00:00Z",
  "viewCount": 1234,
  "relatedSignals": [
    {
      "slug": "byd-battery-breakthrough",
      "title": "BYD announces solid-state battery",
      "overallScore": 82
    }
  ],
  "topics": [
    { "slug": "tesla", "name": "Tesla" },
    { "slug": "battery-tech", "name": "Battery Tech" }
  ],
  "createdAt": "2024-01-15T10:05:00Z"
}
```

---

## Topics

### List Topics

```
GET /api/topics
```

**Query Parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `category` | string | — | Filter by category |
| `trending` | boolean | — | Only trending topics |

**Response:**

```json
{
  "topics": [
    {
      "id": "uuid",
      "name": "OpenAI",
      "slug": "openai",
      "description": "OpenAI AI research company",
      "category": "ai",
      "signalCount": 234,
      "isTrending": true,
      "logoUrl": "https://..."
    }
  ],
  "total": 30
}
```

---

### Get Topic by Slug

```
GET /api/topics/[slug]
```

**Response:**

```json
{
  "id": "uuid",
  "name": "OpenAI",
  "slug": "openai",
  "description": "OpenAI AI research company",
  "category": "ai",
  "signalCount": 234,
  "isTrending": true,
  "logoUrl": "https://...",
  "signals": [
    {
      "id": "uuid",
      "slug": "openai-gpt5-release",
      "title": "OpenAI releases GPT-5",
      "summary": "...",
      "overallScore": 95,
      "createdAt": "2024-01-15T10:05:00Z"
    }
  ],
  "createdAt": "2024-01-01T00:00:00Z"
}
```

---

## Topics

### Follow Topic (Pro+ Required)

```
POST /api/topics/[slug]/follow
```

**Response:**

```json
{
  "success": true,
  "topic": {
    "slug": "tesla",
    "name": "Tesla",
    "isFollowing": true
  }
}
```

---

### Unfollow Topic

```
DELETE /api/topics/[slug]/follow
```

**Response:**

```json
{
  "success": true,
  "topic": {
    "slug": "tesla",
    "name": "Tesla",
    "isFollowing": false
  }
}
```

---

## Trends

### List Trends

```
GET /api/trends
```

**Response:**

```json
{
  "trends": [
    {
      "id": "uuid",
      "name": "AI Agents",
      "slug": "ai-agents",
      "description": "Autonomous AI agent systems",
      "category": "ai",
      "signalCount": 156,
      "momentumScore": 85.5,
      "isActive": true
    }
  ],
  "total": 10
}
```

---

### Get Trend by Slug

```
GET /api/trends/[slug]
```

**Response:**

```json
{
  "id": "uuid",
  "name": "AI Agents",
  "slug": "ai-agents",
  "description": "Autonomous AI agent systems",
  "category": "ai",
  "signalCount": 156,
  "momentumScore": 85.5,
  "isActive": true,
  "signals": [
    {
      "id": "uuid",
      "slug": "...",
      "title": "...",
      "overallScore": 88,
      "createdAt": "2024-01-15T10:05:00Z"
    }
  ],
  "createdAt": "2024-01-01T00:00:00Z"
}
```

---

## Categories

### List Categories

```
GET /api/categories
```

**Response:**

```json
{
  "categories": [
    {
      "slug": "ai",
      "name": "Artificial Intelligence",
      "signalCount": 4521
    },
    {
      "slug": "ev",
      "name": "Electric Vehicles",
      "signalCount": 2103
    },
    {
      "slug": "energy",
      "name": "Energy Transition",
      "signalCount": 1876
    },
    {
      "slug": "climate_tech",
      "name": "Climate Technology",
      "signalCount": 892
    },
    {
      "slug": "robotics",
      "name": "Robotics",
      "signalCount": 1234
    },
    {
      "slug": "semiconductors",
      "name": "Semiconductors",
      "signalCount": 1567
    },
    {
      "slug": "space",
      "name": "Commercial Space",
      "signalCount": 654
    }
  ]
}
```

---

## Search

### Search Signals

```
GET /api/search
```

**Query Parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `q` | string | **required** | Search query |
| `category` | string | — | Filter by category |
| `from` | string | — | Start date (ISO 8601) |
| `to` | string | — | End date (ISO 8601) |
| `minScore` | number | — | Minimum overall_score |
| `sortBy` | string | `relevance` | `relevance` \| `score` \| `date` |
| `page` | number | `1` | Page number |
| `limit` | number | `20` | Results per page |

**Response:**

```json
{
  "signals": [
    {
      "id": "uuid",
      "slug": "tesla-battery-partnership",
      "title": "Tesla announces new battery partnership",
      "summary": "...",
      "category": "ev",
      "overallScore": 87,
      "rank": 1,
      "publishedAt": "2024-01-15T10:00:00Z"
    }
  ],
  "total": 142,
  "page": 1,
  "limit": 20,
  "query": "tesla battery"
}
```

---

### Autocomplete

```
GET /api/search/autocomplete
```

**Query Parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `q` | string | **required** | Prefix to match |

**Response:**

```json
{
  "suggestions": [
    { "type": "topic", "name": "Tesla", "slug": "tesla" },
    { "type": "tag", "name": "Tesla Battery" },
    { "type": "query", "name": "tesla layoffs" }
  ]
}
```

---

## Bookmarks (Auth Required)

### List Bookmarks

```
GET /api/bookmarks
```

**Response:**

```json
{
  "bookmarks": [
    {
      "id": "uuid",
      "signal": {
        "slug": "tesla-battery-partnership",
        "title": "Tesla announces new battery partnership",
        "summary": "...",
        "overallScore": 87,
        "category": "ev"
      },
      "createdAt": "2024-01-15T12:00:00Z"
    }
  ],
  "total": 15
}
```

---

### Add Bookmark

```
POST /api/bookmarks
```

**Request Body:**

```json
{
  "signalId": "uuid"
}
```

**Response:**

```json
{
  "id": "uuid",
  "signalId": "uuid",
  "createdAt": "2024-01-15T12:00:00Z"
}
```

---

### Remove Bookmark

```
DELETE /api/bookmarks/[signalId]
```

**Response:**

```json
{
  "success": true
}
```

---

## Watchlist (Pro+ Required)

### List Watchlist

```
GET /api/watchlist
```

**Response:**

```json
{
  "watchlist": [
    {
      "id": "uuid",
      "type": "company",
      "keyword": "Tesla",
      "notifyEmail": true,
      "createdAt": "2024-01-15T12:00:00Z"
    },
    {
      "id": "uuid",
      "type": "keyword",
      "keyword": "AI Agents",
      "notifyEmail": true,
      "createdAt": "2024-01-15T12:00:00Z"
    }
  ]
}
```

---

### Add Watchlist Item

```
POST /api/watchlist
```

**Request Body:**

```json
{
  "type": "company",
  "keyword": "Tesla",
  "notifyEmail": true
}
```

**Response:**

```json
{
  "id": "uuid",
  "type": "company",
  "keyword": "Tesla",
  "notifyEmail": true,
  "createdAt": "2024-01-15T12:00:00Z"
}
```

---

### Remove Watchlist Item

```
DELETE /api/watchlist/[id]
```

**Response:**

```json
{
  "success": true
}
```

---

## User Settings (Auth Required)

### Get Settings

```
GET /api/settings
```

**Response:**

```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John",
    "plan": "pro",
    "createdAt": "2024-01-01T00:00:00Z"
  },
  "interests": [
    { "category": "ai", "weight": 0.9 },
    { "category": "ev", "weight": 0.7 },
    { "category": "space", "weight": 0.2 }
  ],
  "newsletterSubscriptions": {
    "dailyBrief": true,
    "weeklyRoundup": true,
    "aiDaily": true,
    "evDaily": false
  }
}
```

---

### Update Settings

```
PATCH /api/settings
```

**Request Body:**

```json
{
  "name": "John",
  "newsletterSubscriptions": {
    "dailyBrief": true,
    "weeklyRoundup": true,
    "aiDaily": true,
    "evDaily": true
  }
}
```

**Response:**

```json
{
  "success": true,
  "user": {
    "name": "John",
    "plan": "pro"
  }
}
```

---

## Newsletter

### Subscribe to Newsletter

```
POST /api/newsletter/subscribe
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "types": ["daily_brief", "weekly_roundup"]
}
```

**Response:**

```json
{
  "success": true,
  "message": "Successfully subscribed"
}
```

---

### Unsubscribe from Newsletter

```
GET /api/newsletter/unsubscribe?token=xxx
```

**Response:**

```json
{
  "success": true,
  "message": "Successfully unsubscribed"
}
```

---

## Ads

### Get Ad for Slot

```
GET /api/ads?slot=HEADER
```

**Response:**

```json
{
  "ad": {
    "id": "uuid",
    "type": "image",
    "title": "Sponsored by Cursor",
    "imageUrl": "https://...",
    "targetUrl": "https://cursor.sh",
    "sponsorName": "Cursor"
  }
}
```

---

### Track Impression

```
POST /api/ads/track
```

**Request Body:**

```json
{
  "adId": "uuid",
  "type": "impression",
  "pageUrl": "/homepage"
}
```

---

### Track Click

```
GET /api/ads/click/[adId]
```

**Response:** 302 redirect to `targetUrl`

---

## Stripe Integration

### Create Checkout Session

```
POST /api/checkout/create-session
```

**Request Body:**

```json
{
  "plan": "pro",
  "interval": "monthly"
}
```

**Response:**

```json
{
  "sessionId": "cs_xxx",
  "url": "https://checkout.stripe.com/..."
}
```

---

### Create Billing Portal Session

```
POST /api/billing/portal
```

**Response:**

```json
{
  "url": "https://billing.stripe.com/..."
}
```

---

## Webhooks

### Stripe Webhook

```
POST /api/webhook/stripe
```

**Events Handled:**

| Event | Action |
|-------|--------|
| `checkout.session.completed` | Activate subscription |
| `customer.subscription.updated` | Update plan |
| `customer.subscription.deleted` | Downgrade to free |
| `invoice.payment_failed` | Mark past_due |

---

### Clerk Webhook

```
POST /api/webhook/clerk
```

**Events Handled:**

| Event | Action |
|-------|--------|
| `user.created` | Create user in PostgreSQL |
| `user.updated` | Sync user data |
| `user.deleted` | Soft delete user data |

---

## Admin API (Admin Role Required)

### Dashboard Stats

```
GET /api/admin/stats
```

**Response:**

```json
{
  "signals": { "total": 12847, "today": 234 },
  "users": { "total": 3210, "today": 45 },
  "subscriptions": { "pro": 567, "intelligence": 123 },
  "revenue": { "mrr": 4230, "today": 142 },
  "errors": { "today": 3 }
}
```

---

### Sources Management

```
GET    /api/admin/sources
POST   /api/admin/sources
PATCH  /api/admin/sources/[id]
DELETE /api/admin/sources/[id]
POST   /api/admin/sources/[id]/test
```

---

### Articles Management

```
GET    /api/admin/articles
GET    /api/admin/articles/[id]
POST   /api/admin/articles/[id]/retry
POST   /api/admin/articles/[id]/reprocess
```

---

### Signals Management

```
GET    /api/admin/signals
GET    /api/admin/signals/[id]
PATCH  /api/admin/signals/[id]
POST   /api/admin/signals/[id]/regenerate
```

---

### Users Management

```
GET    /api/admin/users
GET    /api/admin/users/[id]
```

---

### Newsletters Management

```
GET    /api/admin/newsletters
GET    /api/admin/newsletters/[id]
```

---

### Ads Management

```
GET    /api/admin/ads
POST   /api/admin/ads
PATCH  /api/admin/ads/[id]
DELETE /api/admin/ads/[id]
GET    /api/admin/ads/[id]/analytics
```

---

### Logs

```
GET /api/admin/logs/errors
GET /api/admin/logs/fetches
GET /api/admin/logs/ai-pipeline
```

---

## Error Responses

All error responses follow this format:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Signal not found"
  }
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `BAD_REQUEST` | 400 | Invalid request body |
| `UNAUTHORIZED` | 401 | Authentication required |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource already exists |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

---

## Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| Public API | 100 requests | 1 minute |
| Auth API | 60 requests | 1 minute |
| Search API | 30 requests | 1 minute |
| Admin API | 120 requests | 1 minute |
| Webhook endpoints | No limit | — |

---

## Pagination

All list endpoints support pagination:

```
GET /api/signals?page=2&limit=20
```

**Response includes:**

```json
{
  "data": [...],
  "total": 12847,
  "page": 2,
  "limit": 20,
  "hasMore": true
}
```
