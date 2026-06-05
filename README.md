# SLbooking

Sri Lanka's premier booking and marketplace platform — rentals, land, vehicles, businesses, lifestyle services, and tutoring.

---

## Tech Stack

### Infrastructure

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Hosting** | Vercel | Next.js hosting, auto-deploy from GitHub |
| **Database** | Neon (PostgreSQL 16) | Managed serverless PostgreSQL |
| **Cache** | Upstash (Redis) | Serverless Redis — optional, graceful fallback |
| **Search** | Meilisearch Cloud | Managed full-text search |
| **Storage** | Amazon S3 | Images, documents, payment slips |
| **Email** | AWS SES | Transactional emails |
| **CI/CD** | GitHub Actions | Build check on every push; Vercel deploys on main |

### Core Applications

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Web (Frontend + Backend)** | Next.js 15 | React UI + API Routes (SSR, App Router) |
| **Mobile App** | React Native | iOS & Android *(planned — Phase 10)* |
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
| **Amazon S3** | File storage | Listing images, profile photos, documents, payment slips |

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

### Local Development

```
Your App (Next.js dev server)
          ↓
┌─────────────────────────┐
│  Docker Compose         │
│  ├── PostgreSQL 16      │  ← port 5432
│  ├── Redis 7            │  ← port 6379
│  └── Meilisearch v1.7   │  ← port 7700
└─────────────────────────┘
```

### Production

```
Your App (Vercel / Railway / VPS / Render)
          ↓
┌─────────────────────────┐
│  Managed Cloud          │
│  ├── Neon PostgreSQL    │  ← DATABASE_URL
│  ├── Upstash Redis      │  ← REDIS_URL
│  └── Meilisearch Cloud  │  ← MEILISEARCH_URL
└─────────────────────────┘
          ↓
┌─────────────────────────┐
│  AWS                    │
│  ├── S3                 │  ← file storage
│  └── SES               │  ← transactional email
└─────────────────────────┘
```

Same `.env` variable names in both environments — swap the values, nothing else changes.

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy and fill in `.env.local` — see the **Environment Variables** section below.

### 3. Run database migrations

```bash
npm run migrate
```

### 4. Seed admin account and ad packages

```bash
npm run seed
```

Creates the admin user (`ADMIN_EMAIL` / `ADMIN_PASSWORD`) and 6 default ad packages.

### 5. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (port 3000) |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run migrate` | Apply pending database migrations |
| `npm run seed` | Seed admin user + ad packages |

---


## Local Development with Docker

Run PostgreSQL, Redis, and Meilisearch locally via Docker Compose:

```bash
docker compose up -d   # starts PostgreSQL 16 + Redis 7 + Meilisearch v1.7
npm run migrate        # apply schema
npm run dev
```

---

## Service Connections

Each service reads a single env var — swap the value to switch between Docker and cloud.

| Service | File | Env var | Local (Docker) |
|---------|------|---------|----------------|
| PostgreSQL | `src/app/lib/db.ts` | `DATABASE_URL` | `postgresql://postgres:password@localhost:5432/slbooking` |
| Redis | `src/app/lib/redis.ts` | `REDIS_URL` | `redis://localhost:6379` |
| Meilisearch | `src/app/lib/search.ts` | `MEILISEARCH_HOST` | `http://localhost:7700` |

**When hosting on Vercel** — no code changes. Set these 4 env vars in Vercel → Project → Settings → Environment Variables:

| Env var | Where to get it |
|---------|----------------|
| `DATABASE_URL` | Neon dashboard → Connection Details |
| `REDIS_URL` | Upstash dashboard → your Redis instance |
| `MEILISEARCH_HOST` | cloud.meilisearch.com → your instance URL |
| `MEILISEARCH_API_KEY` | cloud.meilisearch.com → your instance API key |

---

## Payment Flow

1. User selects a package on the ad pricing page
2. User is directed to `/ad-payment` — bank transfer details are shown
3. User uploads a receipt photo/PDF of their bank transfer
4. Receipt is stored in S3; payment record created with `status = pending_verification`
5. Admin opens the dashboard → **Payments** tab → clicks **Verify**
6. Listing activates with expiry from the package duration

---

## Project Structure

```
├── .github/workflows/
│   ├── ci.yml                 # Type-check + build on every push/PR
│   └── deploy.yml             # Triggers Vercel deploy after CI passes on main
├── app/api/                   # Next.js API routes (backend)
│   ├── auth/                  # register, login, logout, refresh, reset-password, me
│   ├── users/                 # profile get/update, search by name/email
│   ├── listings/              # CRUD for all 6 listing categories
│   ├── conversations/         # chat conversation list + messages (REST polling)
│   ├── payments/              # payment records
│   ├── admin/                 # listings, users, payments, stats
│   ├── likes/                 # saved listings
│   ├── reviews/               # listing reviews
│   ├── stories/               # community stories CRUD + voting
│   │   ├── route.ts           # GET (list, filter) + POST (create)
│   │   ├── [id]/route.ts      # DELETE own story
│   │   ├── [id]/vote/route.ts # POST upvote / downvote (toggle supported)
│   │   └── my-votes/route.ts  # GET authenticated user's vote history
│   ├── search/                # Meilisearch + PG FTS
│   ├── packages/              # ad packages
│   └── upload/
│       ├── presign/           # S3 presigned upload URLs (listing images, etc.)
│       ├── message/           # Server-side S3 upload for chat attachments
│       ├── listing-image/     # Direct listing image upload (local storage)
│       ├── story-media/       # Story image + video upload
│       ├── ad-media/          # Ad creative upload
│       └── receipt/           # Payment receipt upload
├── src/app/
│   ├── components/
│   │   ├── AddStoryModal.tsx  # Rich text editor + media upload for community stories
│   │   └── ...                # Shared UI components
│   ├── contexts/              # AuthContext, AdminContext
│   ├── lib/
│   │   ├── db.ts              # PostgreSQL pool
│   │   ├── redis.ts           # Redis client (optional)
│   │   ├── search.ts          # Meilisearch client
│   │   ├── s3.ts              # S3 presigned uploads
│   │   ├── jwt.ts             # JWT sign/verify (jose)
│   │   ├── tokens.ts          # Refresh token utilities
│   │   ├── auth.ts            # getAuth() — cookie + Bearer header
│   │   └── apiClient.ts       # Frontend HTTP fetch wrapper
│   └── pages/                 # Page components
├── migrations/                # SQL migration files (run in order)
│   ├── 001_initial_schema.sql
│   ├── 002_*.sql … 005_*.sql
│   ├── 006_stories.sql        # stories table
│   └── 007_story_votes.sql    # story_votes table + vote_story() function
├── scripts/                   # migrate.ts, seed.ts, migrate-to-s3.ts
├── docs/                      # Architecture, API, Database, Setup docs
├── docker-compose.yml         # Local dev: PostgreSQL + Redis + Meilisearch
└── middleware.ts              # JWT route protection
```

---

## Listing Categories

| Category | Description |
|----------|-------------|
| Rental | Houses, apartments, rooms |
| Land | Land plots for sale or lease |
| Vehicle | Cars, bikes, vans |
| Business | Business listings and services |
| Lifestyle | Events, experiences, services |
| Tutoring | Teachers and tutors |

All 25 Sri Lanka districts are supported with province grouping.

---

## Community Stories

The **Blogs** page is a user-submitted story feed. Any logged-in user can publish a story.

**Story flow:**
1. User clicks **Share Your Story** on `/blogs`
2. `AddStoryModal` opens — write title, description (rich text), pick a category, upload up to 5 images/videos
3. Media is uploaded via `POST /api/upload/story-media`; story is created via `POST /api/stories`
4. Story appears in the feed immediately with author avatar, category badge, reading time, and media lightbox
5. Readers can upvote or downvote (vote toggles off on second click, switches on opposite click)
6. Authors and admins can delete stories

**Story categories:** Travel · Rentals · Lifestyle · Weddings · Guide · Food · Adventure

**API routes:**

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/stories?category=&limit=&offset=` | List published stories |
| `POST` | `/api/stories` | Create story (auth required) |
| `DELETE` | `/api/stories/[id]` | Delete own story or any (admin) |
| `POST` | `/api/stories/[id]/vote` | Up/downvote with toggle support |
| `GET` | `/api/stories/my-votes` | Current user's vote history |
| `POST` | `/api/upload/story-media` | Upload story image or video |

---

## Development Modes

**Mock mode** — no backend needed:
```env
NEXT_PUBLIC_DEV_MOCK=true
```
All API calls use `localStorage` mock data. Useful for UI-only development.

**Real backend mode:**
```env
NEXT_PUBLIC_DEV_MOCK=false
```
Requires PostgreSQL + credentials in `.env.local`. Use Docker Compose for local services.

---

## Deployment

See [HOSTING.md](HOSTING.md) for the full hosting plan — Vercel + AWS services, managed database setup, CI/CD, cost estimates, and scale-up path.

---

## Documentation

| Doc | Description |
|-----|-------------|
| [HOSTING.md](HOSTING.md) | Hosting plan — Vercel + AWS, managed services, CI/CD |
| [ROADMAP.md](ROADMAP.md) | Feature roadmap and progress tracker |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System architecture and data flows |
| [docs/DATABASE.md](docs/DATABASE.md) | Full PostgreSQL schema reference |
| [docs/API.md](docs/API.md) | All REST API endpoints |
| [docs/SETUP.md](docs/SETUP.md) | Local development setup guide |
