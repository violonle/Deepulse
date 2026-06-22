# Phase 16 — Production Launch

> Goal: Final preparation for production deployment with monitoring, backup, and security audit.

---

## Dependencies

- Phase 15 (Performance)
- All previous phases complete

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | Production Environment | Deployed to Vercel + Neon + Upstash |
| 2 | Domain + SSL | Custom domain with HTTPS |
| 3 | Monitoring | Error tracking, uptime monitoring |
| 4 | Backup | Database backup strategy |
| 5 | Security Audit | OWASP checklist |
| 6 | Documentation | Deployment + operations docs |
| 7 | Launch Checklist | Pre-launch verification |

---

## Technical Specifications

### Deployment Architecture

```
┌─────────────────────────────────────────────────┐
│                  Vercel Edge                     │
│              (Next.js Frontend + API)            │
└──────────────────────┬──────────────────────────┘
                       │
          ┌────────────┼────────────┐
          ↓            ↓            ↓
   ┌──────────┐ ┌──────────┐ ┌──────────┐
   │  Neon    │ │  Upstash │ │ Railway  │
   │ Postgres │ │  Redis   │ │ Workers  │
   └──────────┘ └──────────┘ └──────────┘
          │            │            │
          └────────────┼────────────┘
                       ↓
              ┌──────────────┐
              │ Cloudflare R2│
              │  (Storage)   │
              └──────────────┘
```

### Environment Variables (Production)

```env
# Production secrets (set in Vercel dashboard)
DATABASE_URL=                 # Neon connection string
REDIS_URL=                    # Upstash connection
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_WEBHOOK_SECRET=
NEXT_PUBLIC_PADDLE_CLIENT_TOKEN=
PADDLE_API_KEY=
PADDLE_WEBHOOK_SECRET=
OPENAI_API_KEY=
BEEHIIV_API_KEY=
BEEHIIV_PUBLICATION_ID=
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
NEXT_PUBLIC_APP_URL=https://techpulse.io
ALERT_DELIVERY_WEBHOOK_URL=
```

### Domain Setup

```
Domain: techpulse.io
SSL: Automatic (Vercel)
DNS: Vercel nameservers
Redirects:
  - www.techpulse.io → techpulse.io
```

### Monitoring Setup

| Service | Purpose | Alert |
|---------|---------|-------|
| Vercel Analytics | Core Web Vitals | Performance regression |
| PostHog | Product analytics | — |
| Sentry | Error tracking | New errors |
| Better Stack | Uptime monitoring | Downtime |
| Neon Dashboard | Database metrics | High CPU/memory |

### Database Backup

```bash
# Neon auto-backups: Daily, 7-day retention
# Manual backup before major changes:
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql
```

### Security Audit Checklist

```
□ No secrets in code or git history
□ Environment variables secured in Vercel
□ Paddle webhook signature verification enabled
□ Supabase Auth middleware protecting all auth routes
□ Admin routes role-checked
□ Rate limiting on API endpoints
□ CORS configured correctly
□ CSP headers set
□ No SQL injection (Prisma parameterized queries)
□ No XSS vulnerabilities (React escaping)
□ CSRF protection via SameSite cookies
□ External links use rel="noopener noreferrer"
□ Image uploads validated (if any)
□ Error messages don't leak internals
□ Logs don't contain PII
```

### Pre-Launch Checklist

```
FUNCTIONALITY
□ RSS fetching runs every 10 minutes
□ AI pipeline processes articles correctly
□ Signals display on homepage
□ Signal detail pages load
□ Topic pages load
□ Trend pages load
□ Search works
□ User sign-up works
□ User sign-in works
□ Settings page works
□ Bookmarks work (Premium+)
□ Watchlist works (Premium)
□ Newsletter sends daily
□ Newsletter sends weekly
□ Paddle checkout works
□ Paddle webhooks handle events
□ Plan enforcement works
□ Ad display works
□ Ad tracking works
□ Admin dashboard works
□ Admin source management works
□ Admin article management works

PERFORMANCE
□ Homepage loads < 1 second
□ All pages Lighthouse > 90
□ Core Web Vitals pass
□ Redis caching active

SEO
□ Sitemap generates correctly
□ RSS feed works
□ Meta tags on all pages
□ Structured data validates
□ robots.txt configured

MONITORING
□ Error tracking active (Sentry)
□ Uptime monitoring active
□ PostHog events tracking
□ Database monitoring active

SECURITY
□ All secrets in environment variables
□ No hardcoded credentials
□ Rate limiting active
□ Admin routes protected
□ Webhook signatures verified
```

### Launch Day Tasks

```
□ Deploy to production
□ Verify DNS propagation
□ Verify SSL certificate
□ Run full smoke test
□ Verify RSS fetching in production
□ Verify AI pipeline in production
□ Verify Paddle in production (live mode)
□ Verify Beehiiv in production
□ Send test newsletter
□ Monitor error rates for 24 hours
□ Announce launch on X
□ Submit to Hacker News
□ Submit to Reddit r/startups
□ Post on LinkedIn
```

---

## Tasks

- [ ] Deploy to Vercel (production)
- [ ] Configure custom domain
- [ ] Verify SSL certificate
- [ ] Set up Neon production database
- [ ] Set up Upstash production Redis
- [ ] Deploy Railway workers
- [ ] Switch Paddle to live mode
- [ ] Switch Supabase to production
- [ ] Switch OpenAI to production keys
- [ ] Configure Beehiiv production
- [ ] Set up Sentry error tracking
- [ ] Set up Better Stack uptime monitoring
- [ ] Configure PostHog production
- [ ] Run security audit
- [ ] Run full smoke test
- [ ] Verify all features work
- [ ] Verify performance targets
- [ ] Verify SEO elements
- [ ] Test newsletter delivery
- [ ] Test Paddle payment flow
- [ ] Monitor for 24 hours
- [ ] Fix any issues found
- [ ] Write deployment documentation
- [ ] Write operations runbook

---

## Acceptance Criteria

- [ ] Site live at techpulse.io
- [ ] All pages load correctly
- [ ] All features functional
- [ ] Paddle live mode working
- [ ] Newsletter delivering correctly
- [ ] RSS fetching automated
- [ ] AI pipeline running
- [ ] Error tracking active
- [ ] Uptime monitoring active
- [ ] Performance targets met
- [ ] Security audit passed
- [ ] Documentation complete
- [ ] 24-hour monitoring stable

---

## Output

TechPulse live in production with full monitoring, backup, and operations documentation.

---

## Post-Launch Priorities

| Priority | Item | Timeline |
|----------|------|----------|
| 1 | Monitor error rates | Day 1–7 |
| 2 | Collect user feedback | Week 1–4 |
| 3 | Optimize AI prompts based on quality | Week 1–2 |
| 4 | Grow newsletter subscribers | Ongoing |
| 5 | SEO content optimization | Week 2–4 |
| 6 | Add more RSS sources | Week 1–4 |
| 7 | Refine scoring weights | Month 2–3 |
| 8 | Launch referral program | Month 2 |
| 9 | Add sponsor sales | Month 3 |
| 10 | Enterprise features | Month 6+ |
