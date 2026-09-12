# SLbooking

Sri Lanka's premier booking and marketplace platform — rentals, land, vehicles, businesses, lifestyle services, and tutoring.

---

## Tech Stack

### Infrastructure

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Hosting** | Vercel | Next.js hosting, auto-deploy from GitHub |
| **Database + Search** | Supabase (PostgreSQL 16) | Managed PostgreSQL + Auth + Storage + FTS + Autocomplete |
| **Cache** | Upstash Redis | Serverless Redis — optional, graceful fallback |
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
| **PostgreSQL (Supabase)** | Core database + search | All structured data — users, listings, payments, messages |
| **`pg_trgm` + `tsvector`** | Fuzzy search & autocomplete | Trigram similarity + FTS via `search_listings_fts` RPC |
| **Redis (Upstash)** | Caching | Optional — graceful fallback if unavailable |

### Messaging & Storage

| Technology | Purpose | Notes |
|-----------|---------|-------|
| **REST polling** | Live chat | Frontend polls `/api/conversations/[id]/messages?since=` every 4 s — no WebSocket or third-party required |
| **Supabase Storage** | File storage | Listing images, profile photos, documents, payment slips *(planned: migrate to Amazon S3)* |

### Auth & Email

For the `contact@slbooking.lk` sender, SES/Supabase SMTP settings, and the required Google Maps pin migration, see [listing location and email setup](docs/listing-location-and-email-setup.md).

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
Your App (Vercel)
          ↓
┌─────────────────────────┐
│  Supabase               │
│  ├── PostgreSQL 16      │  ← database
│  ├── FTS + pg_trgm      │  ← search & autocomplete
│  └── Storage            │  ← file storage (planned: migrate to S3)
└─────────────────────────┘
          ↓
┌─────────────────────────┐
│  Upstash Redis          │  ← caching (REDIS_URL)
└─────────────────────────┘
          ↓
┌─────────────────────────┐
│  AWS SES                │  ← transactional email
└─────────────────────────┘
```
Supabase Database stores text, records, details, comments, and media references.
Amazon S3 stores all uploaded media: listings, stories, advertisements, profile photos,
message attachments, and payment receipts. The private bucket is delivered through
short-lived signed URLs; receipts and message attachments also require authorization.

---
