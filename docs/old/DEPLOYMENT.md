# TechPulse Deployment Guide

## Prerequisites

- Node.js 20+
- Docker & Docker Compose
- PostgreSQL 16+
- Redis 7+

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

```bash
# Required
DATABASE_URL="postgresql://user:password@localhost:5432/techpulse"
REDIS_URL="redis://localhost:6379"
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=""
CLERK_SECRET_KEY=""
STRIPE_SECRET_KEY=""
STRIPE_WEBHOOK_SECRET=""
OPENAI_API_KEY=""
BEEHIIV_API_KEY=""

# Optional
NEXT_PUBLIC_POSTHOG_KEY=""
NEXT_PUBLIC_APP_URL="https://your-domain.com"
```

## Local Development

```bash
# Install dependencies
npm install

# Setup database
npx prisma db push
npx prisma db seed

# Start dev server
npm run dev
```

## Docker Deployment

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

## Production Deployment

### Vercel

1. Connect GitHub repository
2. Set environment variables
3. Deploy automatically

### Self-hosted

```bash
# Build
npm run build

# Start
NODE_ENV=production node .next/standalone/server.js
```

### Railway / Render

1. Connect repository
2. Set environment variables
3. Configure build command: `npm run build`
4. Configure start command: `node .next/standalone/server.js`

## Health Check

```bash
curl http://localhost:3000/api/health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "checks": {
    "database": { "status": "ok", "latency": 5 },
    "redis": { "status": "ok", "latency": 2 }
  }
}
```

## Database Migrations

```bash
# Apply migrations
npx prisma migrate deploy

# Reset database
npx prisma migrate reset
```

## Monitoring

- **Web Vitals**: Tracked via `WebVitals.tsx` component
- **Analytics**: PostHog integration (optional)
- **Health**: `/api/health` endpoint

## Troubleshooting

### Build fails

```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### Database connection issues

```bash
# Check PostgreSQL
pg_isready -h localhost -p 5432

# Reset database
npx prisma migrate reset
```

### Redis connection issues

```bash
# Check Redis
redis-cli ping
```
