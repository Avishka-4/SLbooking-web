# SLbooking

Sri Lanka's premier booking and marketplace platform — rentals, land, vehicles, businesses, lifestyle services, and tutoring.

---

## Tech Stack

### Infrastructure

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Hosting** | Vercel | Next.js hosting, auto-deploy from GitHub |
| **Database** | Supabase (PostgreSQL 16) | Managed PostgreSQL + Auth + Storage |
| **Cache** | Upstash (Redis) | Serverless Redis — optional, graceful fallback |
| **Search** | Meilisearch Cloud | Managed full-text search |
| **Storage** | Supabase Storage | Images, documents, payment slips *(planned: migrate to Amazon S3)* |
| **Email** | AWS SES | Transactional emails |
| **CI/CD** | GitHub Actions | Build check on every push; Vercel deploys on main |

### Core Applications

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Web (Frontend + Backend)** | Next.js 15 | React UI + API Routes (SSR, App Router) |
| **Mobile App** | React Native | iOS & Android *(planned — Phase 2)* |
| **Language** | TypeScript | Type safety across all apps |

### Styling & UI

| Technology | Purpose |
|-----------|---------|
| **Tailwind CSS v4** | Utility-first CSS |
| **shadcn/ui** | Accessible component primitives (Radix UI) |
| **lucide-react** | Icon set |

### Data & Search

| Technology | Purpose | Notes |
|-----------|---------|-------|
| **PostgreSQL** | Core database | All structured data — users, listings, payments, messages |
| **Redis** | Caching | Optional — graceful fallback if unavailable |
| **Meilisearch** | Full-text search | Fast listing search; falls back to PostgreSQL FTS |

### Messaging & Storage

| Technology | Purpose | Notes |
|-----------|---------|-------|
| **REST polling** | Live chat | Frontend polls `/api/conversations/[id]/messages?since=` every 4 s — no WebSocket or third-party required |
| **Supabase Storage** | File storage | Listing images, profile photos, documents, payment slips *(planned: migrate to Amazon S3)* |

### Auth & Email

| Technology | Purpose |
|-----------|---------|
| **Custom JWT** | httpOnly cookies (web) + Bearer header (mobile); short-lived access token + rotating refresh token |
| **AWS SES** | Transactional email (password reset, notifications) |

**Auth token flow:** `POST /api/auth/login` sets `slb_access` (15 min) and `slb_refresh` (30 day) httpOnly cookies. `POST /api/auth/refresh` rotates both — the used refresh token is deleted on every use to prevent replay.

### Payments

Bank transfer only — no payment gateway. Users upload a receipt photo/PDF which an admin manually verifies.

---

## Architecture

### Production

```
Your App (Vercel / Railway / VPS / Render)
          ↓
┌─────────────────────────┐
│  Supabase               │
│  ├── PostgreSQL 16      │  ← DATABASE_URL
│  └── Storage            │  ← file storage (images, docs, receipts)
└─────────────────────────┘
          ↓
┌─────────────────────────┐
│  Managed Cloud          │
│  ├── Upstash Redis      │  ← REDIS_URL
│  └── Meilisearch Cloud  │  ← MEILISEARCH_URL
└─────────────────────────┘
          ↓
┌─────────────────────────┐
│  AWS                    │
│  └── SES               │  ← transactional email
└─────────────────────────┘
```

> **Future:** Storage will migrate from Supabase Storage → Amazon S3 (no other service changes).

Same `.env` variable names in both environments — swap the values, nothing else changes.

---

