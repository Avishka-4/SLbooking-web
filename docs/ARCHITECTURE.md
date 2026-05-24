# System Architecture

## Overview

SLbooking is a marketplace platform for Sri Lanka covering rentals, businesses, land, vehicles, lifestyle services, and tutoring. The web app (Next.js on Vercel) and the planned mobile app (React Native) both consume the same backend API routes.

---

## High-Level Diagram

```
Users (browser / mobile)
          │
          ▼
  ┌───────────────────┐
  │      Vercel       │   ← SSL, global CDN, auto-deploy from GitHub
  │  Next.js 15 App   │
  │                   │
  │  ┌─────────────┐  │
  │  │  React UI   │  │   ← App Router, Server + Client Components
  │  └─────────────┘  │
  │  ┌─────────────┐  │
  │  │ API Routes  │  │   ← /api/* — REST endpoints for web + mobile
  │  └──────┬──────┘  │
  └─────────┼─────────┘
            │
  ┌─────────┼──────────────────────────────────┐
  │         │                                  │
  ▼         ▼                    ▼             ▼
┌──────┐  ┌────────────┐  ┌──────────┐  ┌──────────────┐
│ Neon │  │  Upstash   │  │Meilisearch│  │  Amazon S3   │
│  PG  │  │   Redis    │  │  Cloud   │  │  (uploads)   │
└──────┘  └────────────┘  └──────────┘  └──────────────┘
                                               ▲
                                        ┌──────────────┐
                                        │   AWS SES    │
                                        │   (email)    │
                                        └──────────────┘

  ┌──────────────────────────────┐
  │      React Native App        │   ← iOS + Android (Phase 10)
  │  Same /api/* as web          │
  └──────────────────────────────┘
```

---

## Component Responsibilities

### Vercel
- Hosts the Next.js app globally via edge CDN
- Terminates SSL automatically (Let's Encrypt managed)
- Auto-deploys on every push to `main` via GitHub Actions
- Provides preview deployments for every pull request
- Serves static assets (`/_next/static`, `/public`) at CDN layer

### Next.js (Web + API)
- **React UI** — Server and Client Components, App Router
- **API Routes** (`/api/*`) — RESTful endpoints consumed by both web and mobile
- **Auth** — JWT in httpOnly cookies (web) and Bearer header (mobile)
- **Messaging** — REST polling: frontend calls `GET /api/conversations/[id]/messages?since=` every 4 seconds; no WebSocket or third-party realtime service required

### Neon (PostgreSQL)
- Single source of truth for all structured data — users, listings, payments, messages
- Serverless connection pooling built-in (no PgBouncer needed)
- Full schema documented in [DATABASE.md](./DATABASE.md)
- Daily automated backups on free tier

### Upstash (Redis)
- **Response cache** — caches browse/featured listing API responses (TTL: 5 min)
- **Session store** — stores refresh-token metadata
- Serverless — no idle cost; graceful fallback if unavailable

### Meilisearch Cloud
- Indexes listing data synced from PostgreSQL after each create/update/delete
- Powers the search bar and category/district filter pages
- Falls back to PostgreSQL full-text search if unavailable

### Amazon S3
- Stores listing images, user profile photos, and payment slip receipts
- Upload flow: client requests a pre-signed PUT URL from `/api/upload/presign` → uploads directly to S3 → saves the public S3 URL to PostgreSQL
- Bucket policy: public read for listing images, private for payment documents

### AWS SES
- Transactional email — password reset, listing expiry reminders, booking confirmations
- Sender domain (`slbooking.lk`) verified in SES
- Uses the same AWS IAM credentials as S3

---

## Authentication Flow

```
1. POST /api/auth/login  { email, password }
      │
      ▼
2. API verifies credentials against PostgreSQL (bcrypt)
      │
      ▼
3. API issues:
   • accessToken  (JWT, 15 min, httpOnly cookie)
   • refreshToken (opaque, 30 days, httpOnly cookie + Upstash Redis)
      │
      ▼
4. Client sends accessToken cookie on every request
      │
      ▼
5. middleware.ts verifies JWT signature (no DB hit)
      │
      ▼
6. On expiry → POST /api/auth/refresh  (uses refreshToken cookie)
                       │
                       ▼
                   New accessToken issued
```

---

## Data Flow — Listing Browse

```
User request → Next.js API Route
                    │
            Check Upstash Redis cache
            ┌───────┴───────┐
         HIT│               │MISS
            │          Query Neon PostgreSQL
            │          Sync to Redis (TTL 5 min)
            │               │
            └───────┬───────┘
                    │
               Return JSON
```

---

## Data Flow — Messaging (REST Polling)

```
Sender types message → POST /api/conversations/[id]/messages
                              │
                        Save to PostgreSQL
                              │
                        Return saved message
                              │
                   Sender sees message immediately (optimistic append)

Recipient browser → polls GET /api/conversations/[id]/messages?since={timestamp}
                              │                  every 4 seconds
                        Returns only new messages since last poll
                              │
                   Recipient sees new message within ≤ 4 s
```

---

## Data Flow — File Upload

```
Client → POST /api/upload/presign  { filename, contentType, context }
              │
              ▼
         API generates S3 pre-signed PUT URL (expires 5 min)
              │
              ▼
         Client uploads file directly to S3 (no server proxy)
              │
              ▼
         Client sends the S3 URL to the listing/payment API
              │
              ▼
         API saves URL to PostgreSQL
```

---

## CI/CD Flow

```
git push origin main
        │
        ▼
GitHub Actions — ci.yml
  • npm ci
  • npm run build  (Next.js production build)
        │ passes
        ▼
GitHub Actions — deploy.yml
  • Triggers Vercel deploy via AWS Amplify CLI (or Vercel GitHub integration)
        │
        ▼
Vercel builds + deploys → live at slbooking.lk
```

---

## Environments

| Env | Domain | Notes |
|-----|--------|-------|
| Development | localhost:3000 | `NEXT_PUBLIC_DEV_MOCK=true` — no external services needed |
| Preview | `*.vercel.app` | Auto-created by Vercel for every PR |
| Production | slbooking.lk | Vercel + Neon + Upstash + Meilisearch Cloud + AWS S3/SES |
