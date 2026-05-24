# SLbooking

Sri Lanka's premier booking and marketplace platform — rentals, land, vehicles, businesses, lifestyle services, and tutoring.

---

## Tech Stack

### Infrastructure

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Hosting** | Cloud VPS | Self-managed server |
| **Web Server** | Nginx | Reverse proxy, SSL termination |

### Core Applications

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Web (Frontend + Backend)** | Next.js 15 | React UI + API Routes (SSR, App Router) |
| **Mobile App** | React Native | iOS & Android *(planned)* |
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
| **Supabase Realtime** | Live chat | Broadcast channels only — no Supabase DB or auth used |
| **Amazon S3** | File storage | Listing images, profile photos, documents, payment slips |

### Auth & Email

| Technology | Purpose |
|-----------|---------|
| **Custom JWT** | httpOnly cookies (web) + Bearer header (mobile) |
| **Nodemailer** | Transactional email via SMTP (Gmail, Outlook, custom) |

### Payments

Bank transfer only — no payment gateway. Users upload a receipt photo/PDF which an admin manually verifies.

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Fill in `.env.local` — see the **Environment Variables** section below.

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
| `npm run lint` | Run ESLint |

---

## Environment Variables

All variables live in `.env.local`.

### App

```env
NEXT_PUBLIC_DEV_MOCK=false         # true = use localStorage mocks, skip real API
NEXT_PUBLIC_APP_URL=http://localhost:3000
PORT=3000
```

### Google Maps *(optional)*

```env
NEXT_PUBLIC_GOOGLE_MAPS_KEY=       # Maps JavaScript API + Maps Embed API
```

### PostgreSQL

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/slbooking
```

### Redis *(optional)*

```env
REDIS_URL=redis://localhost:6379
```

### Meilisearch *(optional)*

```env
MEILISEARCH_HOST=http://localhost:7700
MEILISEARCH_API_KEY=your_meilisearch_master_key
```

### Amazon S3

```env
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=slbooking-uploads
```

### JWT

```env
JWT_SECRET=     # Minimum 32 chars — generate: openssl rand -base64 32
```

### Email / SMTP

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
SMTP_FROM=noreply@slbooking.com
```

**Gmail setup:** Enable 2FA → Google Account → Security → App Passwords → generate one for "Mail".

### Supabase Realtime *(messaging)*

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

**Supabase setup:**
1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **Project Settings → API**
3. Copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
4. Copy **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Enable **Realtime** in the Supabase dashboard *(Database → Replication or Realtime tab)*

> No tables, auth, or database configuration on Supabase is needed. Only Realtime Broadcast channels are used.

### Admin seed

```env
ADMIN_EMAIL=admin@slbooking.com
ADMIN_PASSWORD=change-me-in-production
```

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
├── app/api/                   # Next.js API routes (backend)
│   ├── auth/                  # register, login, logout, refresh, reset-password, me
│   ├── users/                 # profile get/update
│   ├── listings/              # CRUD for all 6 listing categories
│   ├── conversations/         # chat conversation list + messages
│   ├── payments/              # payment records
│   ├── admin/                 # listings, users, payments, stats
│   ├── likes/                 # saved listings
│   ├── reviews/               # listing reviews
│   ├── search/                # Meilisearch + PG FTS
│   ├── packages/              # ad packages
│   └── upload/presign/        # S3 presigned upload URLs
├── src/app/
│   ├── components/            # Shared UI components
│   ├── contexts/              # AuthContext, AdminContext
│   ├── lib/
│   │   ├── db.ts              # PostgreSQL pool
│   │   ├── redis.ts           # Redis client
│   │   ├── search.ts          # Meilisearch client
│   │   ├── s3.ts              # S3 presigned uploads
│   │   ├── jwt.ts             # JWT sign/verify (jose)
│   │   ├── tokens.ts          # Refresh token utilities
│   │   ├── auth.ts            # getAuth() — cookie + Bearer header
│   │   ├── supabaseRealtime.ts # Supabase client (Realtime only)
│   │   └── apiClient.ts       # Frontend HTTP fetch wrapper
│   └── pages/                 # Page components
├── migrations/                # SQL migration files
├── scripts/                   # migrate.ts, seed.ts
├── docs/                      # Architecture, API, Database, Setup docs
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
Requires PostgreSQL + credentials in `.env.local`.

---

## Deployment

See [docs/SETUP.md](docs/SETUP.md) for Nginx, SSL (Let's Encrypt), PM2, and CI/CD setup.

---

## Documentation

| Doc | Description |
|-----|-------------|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System architecture and data flows |
| [docs/DATABASE.md](docs/DATABASE.md) | Full PostgreSQL schema reference |
| [docs/API.md](docs/API.md) | All REST API endpoints |
| [docs/SETUP.md](docs/SETUP.md) | VPS deployment guide |
| [ROADMAP.md](ROADMAP.md) | Feature roadmap and progress tracker |
