# Phase 10 — Premium Plans

> Goal: Implement Stripe-powered subscription system with Pro and Intelligence tiers.

---

## Dependencies

- Phase 3 (Authentication)
- Phase 9 (Newsletter)

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | Stripe Integration | Checkout, billing portal |
| 2 | Pro Plan | $9/mo, $99/yr |
| 3 | Intelligence Plan | $29/mo, $299/yr |
| 4 | Webhook Handler | Subscription events |
| 5 | Paywall | Feature gating |
| 6 | Billing Portal | Manage subscription |

---

## Technical Specifications

### Stripe Products

```typescript
// Products to create in Stripe Dashboard:
const PRODUCTS = {
  pro: {
    name: "TechPulse Pro",
    prices: {
      monthly: { amount: 900, currency: "usd", interval: "month" },
      yearly: { amount: 9900, currency: "usd", interval: "year" },
    },
  },
  intelligence: {
    name: "TechPulse Intelligence",
    prices: {
      monthly: { amount: 2900, currency: "usd", interval: "month" },
      yearly: { amount: 29900, currency: "usd", interval: "year" },
    },
  },
};
```

### Checkout Flow

```
1. User clicks "Upgrade" on settings page
2. POST /api/checkout/create-session
3. Create Stripe Checkout Session
4. Redirect to Stripe Checkout
5. User completes payment
6. Stripe redirects to /settings?upgraded=true
7. Webhook updates user.plan in PostgreSQL
```

### Webhook Events

| Event | Action |
|-------|--------|
| `checkout.session.completed` | Activate subscription |
| `customer.subscription.updated` | Update plan status |
| `customer.subscription.deleted` | Downgrade to free |
| `invoice.payment_failed` | Mark subscription past_due |

### Paywall Rules

| Feature | Free | Pro | Intelligence |
|---------|------|-----|-------------|
| Browse website | ✅ | ✅ | ✅ |
| Daily Brief | ✅ | ✅ | ✅ |
| Weekly Roundup | ✅ | ✅ | ✅ |
| Basic search | ✅ | ✅ | ✅ |
| Category browsing | ✅ | ✅ | ✅ |
| Ad-free | ❌ | ✅ | ✅ |
| Personalized feed | ❌ | ✅ | ✅ |
| Personalized newsletter | ❌ | ✅ | ✅ |
| Unlimited bookmarks | ❌ | ✅ | ✅ |
| Advanced search | ❌ | ✅ | ✅ |
| Historical data | ❌ | ✅ | ✅ |
| Watchlist | ❌ | ✅ | ✅ |
| Company monitoring | ❌ | ❌ | ✅ |
| Keyword monitoring | ❌ | ❌ | ✅ |
| Trend monitoring | ❌ | ❌ | ✅ |
| Industry reports | ❌ | ❌ | ✅ |
| Intelligence newsletter | ❌ | ❌ | ✅ |

### Middleware Check

```typescript
// src/lib/plan-gate.ts
function requirePlan(minPlan: "free" | "pro" | "intelligence") {
  const planHierarchy = { free: 0, pro: 1, intelligence: 2 };
  // Check user.plan >= minPlan
}
```

### Pricing Page

```
┌──────────────────────────────────────────────────────────────┐
│                    Choose Your Plan                          │
├──────────────────┬──────────────────┬────────────────────────┤
│     Free         │     Pro          │   Intelligence         │
│                  │    $9/mo         │    $29/mo              │
│   $0             │    $99/yr        │    $299/yr             │
├──────────────────┼──────────────────┼────────────────────────┤
│ ✅ Browse        │ ✅ Everything    │ ✅ Everything          │
│ ✅ Daily Brief   │    Free          │    Pro                 │
│ ✅ Weekly Digest │ ✅ Ad-free       │ ✅ Company monitoring  │
│ ✅ Basic search  │ ✅ Personalized  │ ✅ Keyword monitoring  │
│ ❌ Ads           │ ✅ Watchlist     │ ✅ Trend monitoring    │
│ ❌ Personalized  │ ✅ Advanced      │ ✅ Industry reports    │
│ ❌ Watchlist     │    search        │ ✅ Intelligence NL     │
├──────────────────┼──────────────────┼────────────────────────┤
│   [Current]      │  [Upgrade →]     │  [Upgrade →]           │
└──────────────────┴──────────────────┴────────────────────────┘
```

---

## Tasks

- [ ] Create Stripe account and products
- [ ] Install `stripe` SDK
- [ ] Create checkout session API
- [ ] Create Stripe webhook handler
- [ ] Handle checkout.session.completed
- [ ] Handle customer.subscription.updated
- [ ] Handle customer.subscription.deleted
- [ ] Handle invoice.payment_failed
- [ ] Sync subscription status to users table
- [ ] Create user_subscriptions records
- [ ] Implement plan gate middleware
- [ ] Create pricing page
- [ ] Create upgrade flow (checkout redirect)
- [ ] Create billing portal redirect
- [ ] Add paywall to Pro features
- [ ] Add paywall to Intelligence features
- [ ] Show plan badge in navigation
- [ ] Test checkout flow end-to-end
- [ ] Test webhook handling
- [ ] Test plan enforcement
- [ ] Test upgrade/downgrade flow

---

## Acceptance Criteria

- [ ] Users can upgrade to Pro
- [ ] Users can upgrade to Intelligence
- [ ] Stripe checkout works with test cards
- [ ] Webhooks update user plan correctly
- [ ] Canceling subscription downgrades to free
- [ ] Paywall blocks Pro features for free users
- [ ] Paywall blocks Intelligence features for Pro users
- [ ] Billing portal accessible from settings
- [ ] Plan badge displays correctly
- [ ] No payment data stored in our database

---

## Output

Complete subscription system with Stripe integration and plan-based feature gating.
