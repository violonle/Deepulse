# Phase 3 — Authentication

> Goal: Implement user authentication with Clerk, including sign-up, sign-in, and plan management.

---

## Dependencies

- Phase 2 (Database)

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | Clerk Integration | Sign-up, sign-in, sign-out |
| 2 | User Sync | Clerk → PostgreSQL user sync |
| 3 | Middleware | Route protection for auth-required pages |
| 4 | User Settings Page | Basic profile management |
| 5 | Plan Display | Show current plan in UI |

---

## Technical Specifications

### Clerk Setup

```typescript
// src/app/layout.tsx
import { ClerkProvider } from "@clerk/nextjs";

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html>
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}
```

### Middleware

```typescript
// src/middleware.ts
import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware({
  publicRoutes: [
    "/",
    "/latest",
    "/trending",
    "/category/:path*",
    "/topic/:path*",
    "/trends/:path*",
    "/news/:path*",
    "/search",
    "/api/signals",
    "/api/signals/:path*",
    "/api/topics",
    "/api/topics/:path*",
    "/api/trends",
    "/api/trends/:path*",
    "/api/categories",
    "/api/search",
    "/api/search/autocomplete",
    "/api/ads",
    "/api/ads/track",
    "/api/newsletter/subscribe",
    "/api/webhook/clerk",
    "/api/webhook/stripe",
  ],
});

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
```

### User Sync Webhook

```typescript
// src/app/api/webhook/clerk/route.ts
// Events: user.created, user.updated, user.deleted
// Sync Clerk user → PostgreSQL users table
```

### Protected Routes

| Route | Access |
|-------|--------|
| `/settings` | Authenticated |
| `/bookmarks` | Authenticated |
| `/watchlist` | Pro+ only |
| `/admin/*` | Admin only |
| All other routes | Public |

### Pages

| Page | Route | Description |
|------|-------|-------------|
| Sign Up | `/sign-up` | Clerk component |
| Sign In | `/sign-in` | Clerk component |
| Settings | `/settings` | Profile, plan, preferences |
| Bookmarks | `/bookmarks` | Saved signals |
| Watchlist | `/watchlist` | Tracked entities (Pro+) |

---

## Tasks

- [ ] Create Clerk application
- [ ] Install `@clerk/nextjs`
- [ ] Configure ClerkProvider in root layout
- [ ] Create middleware with public/protected routes
- [ ] Create sign-up page (`/sign-up`)
- [ ] Create sign-in page (`/sign-in`)
- [ ] Create Clerk webhook handler for user sync
- [ ] Implement user sync (Clerk → PostgreSQL)
- [ ] Create settings page (`/settings`)
- [ ] Create bookmarks page (`/bookmarks`)
- [ ] Add plan badge to navigation
- [ ] Test sign-up flow end-to-end
- [ ] Test sign-in flow end-to-end
- [ ] Test route protection

---

## Acceptance Criteria

- [ ] Users can sign up with email
- [ ] Users can sign in / sign out
- [ ] Clerk user syncs to PostgreSQL on first login
- [ ] Protected routes redirect to sign-in
- [ ] Settings page shows user profile
- [ ] Plan badge displays correctly
- [ ] Webhook handles user.created, user.updated, user.deleted

---

## Output

Working authentication system with Clerk, user sync, and protected routes.
