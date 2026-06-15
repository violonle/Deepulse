# Phase 13 — Admin Dashboard

> Goal: Build admin backend for managing sources, articles, signals, users, and ads.

---

## Dependencies

- Phase 7 (Frontend MVP)
- Phase 11 (Advertising)

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | Source Management | CRUD for RSS sources |
| 2 | Article Management | View, retry, reprocess articles |
| 3 | Signal Management | View, edit, regenerate signals |
| 4 | User Management | View users, plans, activity |
| 5 | Newsletter Management | View sends, open rates |
| 6 | Ad Management | Full ad lifecycle |
| 7 | Dashboard Overview | Key metrics at a glance |
| 8 | Error Logs | View system errors |
| 9 | Fetch Logs | View RSS fetch history |

---

## Technical Specifications

### Admin Route Protection

```typescript
// /admin/* requires admin_users record
// Middleware check:
const isAdmin = await prisma.adminUser.findUnique({
  where: { userId: session.userId },
});
if (!isAdmin) redirect("/unauthorized");
```

### Dashboard Overview

```
┌──────────────────────────────────────────────────────────────┐
│                    TechPulse Admin                            │
├──────────┬──────────┬──────────┬──────────┬──────────────────┤
│ Signals  │ Users    │ Subs     │ Revenue  │ Errors (24h)     │
│ 12,847   │ 3,210    │ 890      │ $4,230   │ 3                │
├──────────┴──────────┴──────────┴──────────┴──────────────────┤
│                                                              │
│  [Sources] [Articles] [Signals] [Users] [Newsletters]       │
│  [Ads] [Watchlist] [Logs] [Settings]                        │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │ Recent Signals                                       │    │
│  │ Tesla announces new battery partnership    87  2h ago│    │
│  │ OpenAI releases GPT-5-mini                 82  3h ago│    │
│  │ ...                                                  │    │
│  └─────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────┘
```

### Admin Pages

| Page | Route | Features |
|------|-------|----------|
| Dashboard | `/admin` | Overview metrics |
| Sources | `/admin/sources` | List, add, edit, disable, test RSS |
| Articles | `/admin/articles` | List by status, retry, reprocess |
| Signals | `/admin/signals` | List, view detail, edit, regenerate |
| Users | `/admin/users` | List, search, view plans |
| Newsletters | `/admin/newsletters` | List, view stats |
| Ads | `/admin/ads` | Full CRUD, analytics |
| Logs | `/admin/logs` | Error logs, fetch logs |

### Source Management

```
┌─────────────────────────────────────────────────────┐
│ Sources (20 active)                    [+ Add Source]│
├─────────────────────────────────────────────────────┤
│ Name          │ RSS URL           │ Status │ Last   │
│ TechCrunch    │ techcrunch.com/...│ Active │ 2m ago │
│ The Verge     │ theverge.com/...  │ Active │ 2m ago │
│ ...           │                   │        │        │
└─────────────────────────────────────────────────────┘

Actions: Edit | Disable | Test RSS | View Articles
```

### Article Management

```
┌─────────────────────────────────────────────────────┐
│ Articles                          [Status: ▾ All]   │
├─────────────────────────────────────────────────────┤
│ Title                │ Source     │ Status   │ Time  │
│ Tesla battery deal   │ TechCrunch │ Processed│ 1h ago│
│ OpenAI GPT-5 launch  │ The Verge  │ Pending  │ 5m ago│
│ Failed article       │ Reuters    │ Failed   │ 30m   │
└─────────────────────────────────────────────────────┘

Actions: View | Retry | Reprocess | Delete
```

### Signal Management

```
┌─────────────────────────────────────────────────────┐
│ Signals                             [Category: ▾ All]│
├─────────────────────────────────────────────────────┤
│ Title                │ Score │ Category │ Actions   │
│ Tesla battery deal   │ 87    │ EV       │ Edit/Regen│
│ OpenAI GPT-5 launch  │ 95    │ AI       │ Edit/Regen│
└─────────────────────────────────────────────────────┘

Edit: category, tags, why_it_matters
Regenerate: re-run AI pipeline
```

---

## Tasks

- [ ] Create admin layout with sidebar navigation
- [ ] Implement admin role check middleware
- [ ] Create dashboard overview page
- [ ] Implement source management (CRUD)
- [ ] Add RSS test button for sources
- [ ] Create article list page with status filter
- [ ] Implement article retry functionality
- [ ] Implement article reprocess functionality
- [ ] Create signal list page with category filter
- [ ] Implement signal edit (category, tags, why_it_matters)
- [ ] Implement signal regeneration
- [ ] Create user list page with search
- [ ] Create newsletter list page with stats
- [ ] Create ad management page (full CRUD)
- [ ] Create ad analytics view
- [ ] Create error logs page
- [ ] Create fetch logs page
- [ ] Add dashboard metrics API
- [ ] Test all admin CRUD operations
- [ ] Test role-based access control

---

## Acceptance Criteria

- [ ] Only admins can access /admin routes
- [ ] Dashboard shows correct metrics
- [ ] Sources can be added, edited, disabled
- [ ] RSS test button works
- [ ] Articles can be viewed, retried, reprocessed
- [ ] Signals can be viewed, edited, regenerated
- [ ] Users can be viewed and searched
- [ ] Newsletter stats displayed
- [ ] Ads can be fully managed
- [ ] Error logs visible with filtering
- [ ] Fetch logs visible with history
- [ ] All actions audit-logged

---

## Output

Complete admin dashboard for managing all aspects of TechPulse.
