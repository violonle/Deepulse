# Phase 1 — Project Bootstrap

> Goal: Initialize the project skeleton with all tooling, linting, and CI/CD.

---

## Dependencies

None — this is the first phase.

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | Next.js 15 App | App Router, TypeScript strict mode |
| 2 | TailwindCSS | Configured with Shadcn UI |
| 3 | ESLint + Prettier | Enforced on commit via lint-staged + husky |
| 4 | Project Structure | `src/`, `prisma/`, `public/`, `lib/`, `components/` |
| 5 | Environment Config | `.env.example` with all required variables |
| 6 | README.md | Setup instructions, tech stack, scripts |

---

## Technical Specifications

### Project Structure

```
deeppulse/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/             # Shared UI components
│   │   └── ui/                 # Shadcn primitives
│   ├── lib/                    # Utilities, configs
│   │   ├── prisma.ts           # Prisma client singleton
│   │   └── utils.ts
│   └── types/                  # Shared TypeScript types
├── prisma/
│   └── schema.prisma
├── public/
├── .env.example
├── .eslintrc.json
├── .prettierrc
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

### Environment Variables (.env.example)

```env
# Database
DATABASE_URL="postgresql://user:password@host:5432/techpulse"

# Redis
REDIS_URL="redis://default:password@host:6379"

# Clerk (Auth)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=""
CLERK_SECRET_KEY=""

# Stripe
STRIPE_SECRET_KEY=""
STRIPE_WEBHOOK_SECRET=""
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=""

# OpenAI
OPENAI_API_KEY=""

# Beehiiv
BEEHIIV_API_KEY=""
BEEHIIV_PUBLICATION_ID=""

# PostHog
NEXT_PUBLIC_POSTHOG_KEY=""
NEXT_PUBLIC_POSTHOG_HOST=""

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Package Dependencies

```json
{
  "dependencies": {
    "next": "^15.x",
    "react": "^19.x",
    "react-dom": "^19.x",
    "@clerk/nextjs": "^6.x",
    "@prisma/client": "^6.x",
    "tailwindcss": "^4.x",
    "@tanstack/react-query": "^5.x",
    "class-variance-authority": "^0.7.x",
    "clsx": "^2.x",
    "tailwind-merge": "^2.x",
    "lucide-react": "^0.4.x"
  },
  "devDependencies": {
    "typescript": "^5.x",
    "prisma": "^6.x",
    "eslint": "^9.x",
    "eslint-config-next": "^15.x",
    "prettier": "^3.x",
    "prettier-plugin-tailwindcss": "^0.6.x",
    "husky": "^9.x",
    "lint-staged": "^15.x"
  }
}
```

---

## Tasks

- [ ] Initialize Next.js 15 project with TypeScript
- [ ] Configure TailwindCSS + Shadcn UI
- [ ] Set up ESLint + Prettier
- [ ] Configure husky + lint-staged
- [ ] Create project directory structure
- [ ] Create `.env.example`
- [ ] Create Prisma client singleton (`lib/prisma.ts`)
- [ ] Create README.md
- [ ] Verify `npm run dev` starts successfully
- [ ] Verify `npm run lint` passes

---

## Acceptance Criteria

- [ ] Project runs locally with `npm run dev`
- [ ] `npm run lint` passes with zero errors
- [ ] `npx prisma generate` runs successfully
- [ ] All environment variables documented in `.env.example`
- [ ] Git hooks enforce linting on commit

---

## Output

Clean, runnable Next.js 15 project skeleton ready for database work.
