# Phase 14 — SEO

> Goal: Optimize all pages for search engines with structured data, sitemaps, and meta tags.

---

## Dependencies

- Phase 7 (Frontend MVP)
- Phase 5 (AI Pipeline)

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | Meta Tags | Title, description, OG tags per page |
| 2 | Structured Data | Schema.org JSON-LD |
| 3 | Sitemap | Auto-generated XML sitemap |
| 4 | RSS Feed | Site-wide RSS feed |
| 5 | Canonical URLs | Duplicate content prevention |
| 6 | Internal Linking | Related signals, topics |
| 7 | Performance | Core Web Vitals optimization |

---

## Technical Specifications

### Meta Tags

```typescript
// src/app/news/[slug]/page.tsx
export async function generateMetadata({ params }) {
  const signal = await getSignal(params.slug);

  return {
    title: `${signal.title} | TechPulse`,
    description: signal.summary,
    openGraph: {
      title: signal.title,
      description: signal.summary,
      type: "article",
      url: `https://techpulse.io/news/${signal.slug}`,
      siteName: "TechPulse",
    },
    twitter: {
      card: "summary_large_image",
      title: signal.title,
      description: signal.summary,
    },
    alternates: {
      canonical: `https://techpulse.io/news/${signal.slug}`,
    },
  };
}
```

### Structured Data (JSON-LD)

```json
// Signal Page
{
  "@context": "https://schema.org",
  "@type": "NewsArticle",
  "headline": "Tesla announces new battery partnership",
  "description": "Summary text...",
  "author": { "@type": "Organization", "name": "TechPulse" },
  "publisher": {
    "@type": "Organization",
    "name": "TechPulse",
    "logo": { "@type": "ImageObject", "url": "https://techpulse.io/logo.png" }
  },
  "datePublished": "2024-01-15T10:00:00Z",
  "mainEntityOfPage": "https://techpulse.io/news/tesla-battery-partnership",
  "about": [
    { "@type": "Organization", "name": "Tesla" },
    { "@type": "Thing", "name": "Battery Technology" }
  ]
}

// Topic Page
{
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "name": "Tesla - TechPulse",
  "description": "Latest signals about Tesla",
  "url": "https://techpulse.io/topic/tesla"
}

// Category Page
{
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "name": "AI - TechPulse",
  "description": "Latest AI industry signals",
  "url": "https://techpulse.io/category/ai"
}
```

### Sitemap Generation

```typescript
// src/app/sitemap.ts
import { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const signals = await prisma.signal.findMany({
    select: { slug: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 50000,
  });

  const topics = await prisma.topic.findMany({
    select: { slug: true, updatedAt: true },
  });

  const trends = await prisma.trend.findMany({
    select: { slug: true, updatedAt: true },
  });

  return [
    { url: "https://techpulse.io", lastModified: new Date() },
    { url: "https://techpulse.io/latest", lastModified: new Date() },
    { url: "https://techpulse.io/trending", lastModified: new Date() },
    ...["ai", "ev", "energy", "climate-tech", "robotics", "semiconductors", "space"].map(
      (slug) => ({ url: `https://techpulse.io/category/${slug}`, lastModified: new Date() })
    ),
    ...topics.map((t) => ({
      url: `https://techpulse.io/topic/${t.slug}`,
      lastModified: t.updatedAt,
    })),
    ...trends.map((t) => ({
      url: `https://techpulse.io/trends/${t.slug}`,
      lastModified: t.updatedAt,
    })),
    ...signals.map((s) => ({
      url: `https://techpulse.io/news/${s.slug}`,
      lastModified: s.createdAt,
    })),
  ];
}
```

### RSS Feed

```typescript
// src/app/feed.xml/route.ts
// Generate RSS feed of latest 50 signals
// Include title, summary, link, pubDate
```

### robots.txt

```
User-agent: *
Allow: /
Disallow: /admin
Disallow: /api
Disallow: /settings
Disallow: /bookmarks
Disallow: /watchlist

Sitemap: https://techpulse.io/sitemap.xml
```

### Internal Linking Strategy

| From | To | Method |
|------|----|--------|
| Signal page | Related signals | "Related Signals" section |
| Signal page | Topic page | Topic tags link to /topic/[slug] |
| Signal page | Original source | "Read Original" button |
| Topic page | Signal list | Latest signals for topic |
| Topic page | Related topics | "Related Topics" sidebar |
| Category page | Topic list | Topics in category |
| Homepage | All pages | Navigation + trending sidebar |

---

## Tasks

- [ ] Add meta tags to all page types
- [ ] Add Open Graph tags
- [ ] Add Twitter Card tags
- [ ] Add canonical URLs
- [ ] Add JSON-LD structured data to signal pages
- [ ] Add JSON-LD to topic pages
- [ ] Add JSON-LD to category pages
- [ ] Generate dynamic sitemap
- [ ] Create robots.txt
- [ ] Create RSS feed endpoint
- [ ] Add related signals to signal pages
- [ ] Add topic links in signal tags
- [ ] Optimize images (next/image)
- [ ] Implement lazy loading
- [ ] Optimize Core Web Vitals
- [ ] Test with Google Rich Results Test
- [ ] Test with Google Search Console

---

## Acceptance Criteria

- [ ] All pages have unique title tags
- [ ] All pages have meta descriptions
- [ ] OG tags render correctly on social media
- [ ] Structured data validates in Rich Results Test
- [ ] Sitemap includes all public pages
- [ ] Sitemap auto-updates with new content
- [ ] RSS feed works with feed readers
- [ ] robots.txt blocks admin/api routes
- [ ] Canonical URLs prevent duplicate content
- [ ] Related signals display correctly
- [ ] Core Web Vitals pass (LCP < 2.5s, FID < 100ms, CLS < 0.1)

---

## Output

SEO-optimized TechPulse with structured data, sitemaps, and search engine readiness.
