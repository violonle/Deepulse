# V4 Optimization Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Complete the V4 product optimization layer after the Free/Premium migration by closing alert delivery, report generation, analyst quality, company matching, and admin efficiency gaps.

**Architecture:** Keep the current V4 data model as the source of truth: `user_follows`, `watchlists`, `trend_reports`, and `alert_rules`. Add small service modules under `src/lib/` and focused API/page updates rather than creating parallel product flows. Treat AI/LLM features as replaceable adapters so deterministic fallback behavior remains available when providers are not configured.

**Tech Stack:** Next.js App Router, Prisma/PostgreSQL, Supabase Auth, existing AI provider configuration, existing newsletter/Beehiiv worker conventions, Tailwind CSS.

---

## Phase 1: Close Product Loops

### Task 1: Structure Company Follow Matching

**Files:**
- Modify: `src/lib/follows.ts`
- Modify: `src/app/api/follows/route.ts`
- Test/Verify: `npm run build`

**Steps:**
1. Add a helper in `src/lib/follows.ts` to match company follows against `signal.entities.companies` when available.
2. Keep the existing title/summary fallback for older records without structured entities.
3. Normalize company names with trim/lowercase comparison only; avoid fuzzy matching in this pass.
4. Update `getFollowedSignals()` to prefer structured entity matches before fallback text filters.
5. Run `npm run build`.
6. Smoke test `/following` with at least one company follow in local data.

**Risk:** `entities` is JSON and may have inconsistent shape from older imports. The implementation must guard all JSON reads.

### Task 2: Add Alert Evaluation Service

**Files:**
- Create: `src/lib/alerts.ts`
- Modify: `src/lib/watchlist-matcher.ts`
- Create: `src/app/api/admin/alerts/evaluate/route.ts`
- Test/Verify: `npm run build`

**Steps:**
1. Create `evaluateAlertRules()` in `src/lib/alerts.ts`.
2. Read enabled `alert_rules` with their `watchlist` and recent matching signals.
3. Support three alert types:
   - `major_event`: matching signal `overallScore >= 80`
   - `momentum_change`: matching signal `trendScore >= 75`
   - `report_ready`: new `trend_reports` related to watchlist topic/keyword where possible
4. Return evaluation results without sending email yet.
5. Add admin-only route `POST /api/admin/alerts/evaluate` for manual evaluation.
6. Run `npm run build`.

**Risk:** This should not send notifications yet. It is an evaluation layer only.

### Task 3: Add Alert Delivery Log

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/<timestamp>_alert_delivery_log/migration.sql`
- Modify: `src/lib/alerts.ts`
- Test/Verify: `npx prisma generate`, `npx prisma migrate deploy`, `npm run build`

**Steps:**
1. Add `AlertDelivery` model with `userId`, `alertRuleId`, `signalId?`, `reportId?`, `channel`, `status`, `createdAt`.
2. Add uniqueness guard to prevent duplicate delivery for the same rule and signal/report.
3. Extend alert evaluation to write pending delivery rows.
4. Do not add real email sending in this task.
5. Run Prisma generation and migration.
6. Run build.

**Risk:** Migration must be additive only.

### Task 4: Connect Email Delivery

**Files:**
- Modify: `src/lib/alerts.ts`
- Reuse: existing newsletter/Beehiiv or email delivery utilities if available
- Create: `src/app/api/admin/alerts/deliver/route.ts`
- Test/Verify: `npm run build`

**Steps:**
1. Add a delivery function that reads pending `AlertDelivery` rows.
2. Send email only when a user email exists and `watchlist.notifyEmail` is true.
3. Mark rows as `sent` or `failed`.
4. Add admin-only manual route `POST /api/admin/alerts/deliver`.
5. Keep the route manual; scheduling can be added later.

**Risk:** Email provider configuration may be incomplete. Failed rows must be retained for audit.

---

## Phase 2: Improve Intelligence Quality

### Task 5: Add Trend Report Generation Service

**Files:**
- Create: `src/lib/reports.ts`
- Create: `src/app/api/admin/reports/generate/route.ts`
- Modify: `src/app/admin/reports/page.tsx`
- Test/Verify: `npm run build`

**Steps:**
1. Create deterministic report generation from trend signals:
   - summarize top signals
   - compute momentum note from `momentumScore`
   - produce `futureOutlook` from recent signal categories and score distribution
2. Add admin route to generate report for a `trendId` and `period`.
3. Add a button in admin reports page to generate a report for selected trend.
4. Store generated reports in `trend_reports`.
5. Run build.

**Risk:** Deterministic reports are not as strong as LLM output but provide a reliable baseline.

### Task 6: Add Optional LLM Report Adapter

**Files:**
- Modify: `src/lib/reports.ts`
- Reuse: `src/lib/ai-provider.ts`
- Test/Verify: `npm run build`

**Steps:**
1. Detect configured active AI provider/model using existing admin AI provider configuration.
2. If provider is configured, generate report summary with LLM.
3. If provider is missing or fails, fall back to deterministic report generation.
4. Log provider failures through existing error log patterns.

**Risk:** AI provider failures must not block report generation.

### Task 7: Upgrade AI Analyst With Provider Adapter

**Files:**
- Modify: `src/app/api/analyst/query/route.ts`
- Create: `src/lib/analyst.ts`
- Reuse: `src/lib/ai-provider.ts`
- Test/Verify: `npm run build`

**Steps:**
1. Move analyst context gathering and answer generation into `src/lib/analyst.ts`.
2. Build a context object from matching signals, trends, reports, follows, and watchlists.
3. If AI provider is configured, ask the provider to answer with citations.
4. If provider fails or is not configured, keep current deterministic answer.
5. Preserve the existing API response shape.

**Risk:** Do not expose provider errors to users. Return useful fallback answers.

### Task 8: Add Analyst Query History

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/<timestamp>_analyst_query_log/migration.sql`
- Modify: `src/app/api/analyst/query/route.ts`
- Modify: `src/app/intelligence/analyst/page.tsx`
- Test/Verify: `npx prisma generate`, `npx prisma migrate deploy`, `npm run build`

**Steps:**
1. Add `AnalystQuery` model with `userId`, `query`, `answer`, `citations`, `createdAt`.
2. Store each Premium analyst query.
3. Show recent query history on the analyst page.
4. Keep delete/export out of scope for this pass.

**Risk:** Citation JSON must be sanitized and size-limited.

---

## Phase 3: Admin And UX Efficiency

### Task 9: Add Admin Filters And Pagination

**Files:**
- Modify: `src/app/api/admin/reports/route.ts`
- Modify: `src/app/api/admin/alerts/route.ts`
- Modify: `src/app/admin/reports/page.tsx`
- Modify: `src/app/admin/alerts/page.tsx`
- Test/Verify: `npm run build`

**Steps:**
1. Add `page`, `limit`, and simple filters to admin reports and alerts APIs.
2. Reports filters: `period`, `trendId`.
3. Alerts filters: `enabled`, `alertType`.
4. Add compact controls in pages.
5. Keep default `limit=50`.

**Risk:** Avoid overbuilding tables; use existing admin visual style.

### Task 10: Improve Watchlists UX With Alert Rule Controls

**Files:**
- Modify: `src/components/watchlists/WatchlistsManager.tsx`
- Modify: `src/app/api/alerts/route.ts` only if needed
- Test/Verify: `npm run build`

**Steps:**
1. Add inline alert rule toggles per watchlist item.
2. Support `major_event`, `momentum_change`, and `report_ready`.
3. Use existing `/api/alerts` POST/PATCH/DELETE.
4. Show Premium required message clearly when Free users try to create watchlists.

**Risk:** Keep the component compact; avoid turning it into a complex dashboard.

### Task 11: Add Empty-State Guidance For Intelligence Pages

**Files:**
- Modify: `src/app/intelligence/page.tsx`
- Modify: `src/app/intelligence/analyst/page.tsx`
- Modify: `src/app/watchlists/page.tsx`
- Test/Verify: `npm run build`

**Steps:**
1. Improve empty states for no reports, no watchlists, no AI provider.
2. Provide direct links to relevant actions: search, watchlists, admin reports.
3. Keep copy concise and product-like.

**Risk:** Do not add explanatory marketing sections.

### Task 12: Final Verification Pass

**Files:**
- No planned edits unless verification finds issues.

**Steps:**
1. Run `npx prisma generate`.
2. Run `npx prisma migrate deploy`.
3. Run `npm run build`.
4. Restart dev server.
5. Smoke test:
   - `/`
   - `/following`
   - `/watchlists`
   - `/intelligence`
   - `/intelligence/analyst`
   - `/admin/reports`
   - `/admin/alerts`
   - `/api/reports`
6. Verify unauthenticated APIs return 401 where expected:
   - `/api/follows`
   - `/api/watchlists`
   - `/api/alerts`
   - `/api/analyst/query`

---

## Recommended Execution Order

1. Task 1: Company follow matching
2. Task 2: Alert evaluation
3. Task 3: Alert delivery log
4. Task 4: Email delivery
5. Task 5: Deterministic report generation
6. Task 6: Optional LLM report adapter
7. Task 7: AI Analyst provider adapter
8. Task 8: Analyst query history
9. Task 10: Watchlists alert rule UX
10. Task 9: Admin filters and pagination
11. Task 11: Empty-state guidance
12. Task 12: Final verification

## Suggested Milestones

- **Milestone A: Monitoring Loop Complete** — Tasks 1-4
- **Milestone B: Intelligence Quality Upgrade** — Tasks 5-8
- **Milestone C: Product Polish And Admin Efficiency** — Tasks 9-12

## Completion Criteria

- Alerts can be evaluated, logged, and delivered without duplicate sends.
- Trend reports can be generated from existing trend/signal data.
- AI Analyst uses configured AI providers when available and deterministic fallback otherwise.
- Company follows match structured entities before text fallback.
- Admin has no dead zones for reports, alerts, watchlists, and analyst logs.
- `npm run build` passes and key routes smoke test successfully.
