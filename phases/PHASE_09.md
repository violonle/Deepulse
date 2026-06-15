# Phase 9 — Newsletter

> Goal: Build newsletter generation and sending via Beehiiv integration.

---

## Dependencies

- Phase 5 (AI Pipeline)
- Phase 6 (Ranking Engine)

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | Newsletter Generator | Create newsletter content from signals |
| 2 | Beehiiv Integration | Push and send via Beehiiv API |
| 3 | Daily Brief | Top 10 signals, daily at 8am ET |
| 4 | Weekly Roundup | Top 50 signals, weekly |
| 5 | Premium Newsletters | AI Daily, EV Daily, etc. |
| 6 | Subscription Flow | User subscribes to newsletter |
| 7 | Unsubscribe | One-click unsubscribe |

---

## Technical Specifications

### Newsletter Types

| Type | Content | Frequency | Audience |
|------|---------|-----------|----------|
| Daily Brief | Top 10 signals | Daily 8am ET | All subscribers |
| Weekly Roundup | Top 50 + trends | Weekly Sunday | All subscribers |
| AI Daily | AI category signals | Daily | Pro+ |
| EV Daily | EV category signals | Daily | Pro+ |
| Energy Weekly | Energy category signals | Weekly | Pro+ |
| Semiconductor Weekly | Semi category signals | Weekly | Pro+ |
| Space Weekly | Space category signals | Weekly | Pro+ |

### Newsletter HTML Template

```html
<!-- TechPulse Daily Brief -->
<div style="max-width: 600px; margin: 0 auto;">
  <h1>TechPulse Daily Brief</h1>
  <p>{{ date }} · Top 10 Signals</p>

  {{#each signals}}
  <div style="border-bottom: 1px solid #eee; padding: 16px 0;">
    <span style="background: #4361ee; color: white; padding: 2px 8px; border-radius: 4px;">
      {{ category }}
    </span>
    <span style="float: right; font-weight: bold;">{{ overall_score }}</span>

    <h3><a href="{{ signal_url }}">{{ title }}</a></h3>
    <p>{{ summary }}</p>

    <strong>Why It Matters:</strong>
    <ul>
      {{#each why_it_matters.points}}
      <li>{{ this }}</li>
      {{/each}}
    </ul>

    <a href="{{ original_url }}" style="background: #4361ee; color: white; padding: 8px 16px; border-radius: 4px; text-decoration: none;">
      Read Original →
    </a>
  </div>
  {{/each}}

  <p style="color: #666; font-size: 12px;">
    TechPulse — Discover the Signals That Matter.
    <a href="{{ unsubscribe_url }}">Unsubscribe</a>
  </p>
</div>
```

### Beehiiv API Integration

```typescript
// POST https://api.beehiiv.com/v2/publications/{publication_id}/posts
// Create draft post

// POST https://api.beehiiv.com/v2/publications/{publication_id}/posts/{post_id}/publish
// Publish immediately or schedule

// POST https://api.beehiiv.com/v2/publications/{publication_id}/subscriptions
// Add subscriber
```

### Newsletter Generation Flow

```
1. Cron trigger (daily 7:30am ET / weekly Saturday 7am ET)
2. Query top signals for newsletter type
3. Generate HTML from template
4. Push to Beehiiv as draft
5. Schedule for send time
6. Log to newsletters table
7. Update newsletter_subscribers
```

### Subscription Management

| Action | API |
|--------|-----|
| Subscribe | `POST /api/newsletter/subscribe` |
| Unsubscribe | `GET /api/newsletter/unsubscribe?token=xxx` |
| Manage preferences | `GET /settings/newsletter` |

---

## Tasks

- [ ] Create Beehiiv API client
- [ ] Design newsletter HTML template
- [ ] Implement Daily Brief generator
- [ ] Implement Weekly Roundup generator
- [ ] Implement category newsletter generators (AI, EV, etc.)
- [ ] Create newsletter generation worker
- [ ] Set up cron schedules (daily 7:30am ET, weekly Saturday)
- [ ] Create subscription API endpoint
- [ ] Create unsubscribe endpoint
- [ ] Add newsletter subscription to settings page
- [ ] Create newsletter preference UI
- [ ] Test Daily Brief generation
- [ ] Test Weekly Roundup generation
- [ ] Test Beehiiv delivery
- [ ] Test unsubscribe flow
- [ ] Verify email formatting across clients

---

## Acceptance Criteria

- [ ] Daily Brief generated and sent at 8am ET
- [ ] Weekly Roundup generated and sent Sunday
- [ ] Category newsletters generated correctly
- [ ] Newsletter HTML renders in Gmail, Outlook, Apple Mail
- [ ] Users can subscribe from settings
- [ ] One-click unsubscribe works
- [ ] Newsletter content matches top signals
- [ ] Links point to correct signal pages
- [ ] Beehiiv integration stable

---

## Output

Automated newsletter system generating and delivering daily/weekly signals via Beehiiv.
