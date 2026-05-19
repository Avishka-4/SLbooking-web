# System Architecture

## Overview

SLbooking is a marketplace platform for Sri Lanka covering rentals, businesses, land, vehicles, lifestyle services, and tutoring. The system is split into a web app (Next.js) and a mobile app (React Native), both consuming the same backend API.

---

## High-Level Diagram

```
                        ┌──────────────────────┐
                        │      Nginx (VPS)      │
                        │  Reverse Proxy + SSL  │
                        └──────┬───────┬────────┘
                               │       │
                ┌──────────────▼──┐  ┌─▼───────────────┐
                │  Next.js App    │  │  Socket.IO Server │
                │  (port 3000)    │  │  (port 3001)      │
                │                 │  │                   │
                │  ┌───────────┐  │  │  Real-time chat   │
                │  │  React UI │  │  │  Pub/Sub via Redis│
                │  └───────────┘  │  └──────────┬────────┘
                │  ┌───────────┐  │             │
                │  │ API Routes│  │             │
                │  └─────┬─────┘  │             │
                └────────┼────────┘             │
                         │                      │
          ┌──────────────┼──────────────────────┤
          │              │                      │
    ┌─────▼──────┐ ┌─────▼──────┐  ┌───────────▼────┐
    │ PostgreSQL │ │   Redis    │  │  Meilisearch   │
    │  (core DB) │ │ (cache +   │  │  (search index)│
    │            │ │  pub/sub)  │  │                │
    └────────────┘ └────────────┘  └────────────────┘

    ┌──────────────────────────────┐
    │         Amazon S3            │
    │  (images, docs, avatars)     │
    └──────────────────────────────┘

    ┌──────────────────────────────┐
    │      React Native App        │
    │  (iOS + Android)             │
    │  Same API as web             │
    └──────────────────────────────┘
```

---

## Component Responsibilities

### Nginx
- Terminates SSL (Let's Encrypt / Certbot)
- Reverse-proxies `/` → Next.js on port 3000
- Reverse-proxies `/socket.io` → Socket.IO server on port 3001
- Serves `/_next/static` and `/public` assets directly (static file caching)
- Rate limiting on auth endpoints

### Next.js (Web + API)
- **React UI** — server and client components, App Router
- **API Routes** (`/api/*`) — RESTful endpoints consumed by both web and mobile
- **Auth** — JWT-based, tokens stored in httpOnly cookies
- **Image optimisation** — `next/image` for responsive images

### Socket.IO Server
- Handles real-time bidirectional messaging between users
- Uses Redis adapter so multiple Node processes share the same pub/sub channel
- Authenticates connections with the same JWT used by the REST API

### PostgreSQL
- Single source of truth for all structured data
- Connection pooling via **PgBouncer** (recommended for VPS deployments)
- Full schema documented in [DATABASE.md](./DATABASE.md)

### Redis
- **Response cache** — caches browse/featured listing API responses (TTL: 5 min)
- **Session store** — stores refresh-token metadata
- **Pub/Sub** — Socket.IO Redis adapter for multi-instance messaging

### Meilisearch
- Indexes listing data synced from PostgreSQL after each write
- Powers the search bar and category filter pages (district, price, category)
- Kept in sync by the Next.js API after every listing create/update/delete

### Amazon S3
- Stores listing images, user profile photos, and verification documents
- Upload flow: client gets a pre-signed URL from `/api/upload/presign` → uploads directly to S3 → saves the public S3 URL to PostgreSQL
- Bucket policy: public read for listing images, private for documents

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
   • accessToken  (JWT, 15 min, stored in httpOnly cookie)
   • refreshToken (opaque, 30 days, stored in httpOnly cookie + Redis)
      │
      ▼
4. Client sends accessToken cookie on every request
      │
      ▼
5. Middleware verifies JWT signature (no DB hit)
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
            Check Redis cache
            ┌───────┴───────┐
         HIT│               │MISS
            │          Query PostgreSQL
            │          Sync to Redis (TTL 5min)
            │               │
            └───────┬───────┘
                    │
               Return JSON
```

---

## Data Flow — File Upload

```
Client → POST /api/upload/presign  { filename, contentType }
              │
              ▼
         API generates S3 pre-signed PUT URL (expires 5 min)
              │
              ▼
         Client uploads file directly to S3
              │
              ▼
         Client sends the S3 URL to the listing create/update API
              │
              ▼
         API saves URL to PostgreSQL
```

---

## Environments

| Env | Domain | Notes |
|-----|--------|-------|
| Development | localhost:3000 | `NEXT_PUBLIC_DEV_MOCK=true` — no external services needed |
| Staging | staging.slbooking.lk | Mirrors production stack, seeded with test data |
| Production | slbooking.lk | Full stack on VPS |
