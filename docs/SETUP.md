# Development Setup

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 20+ | https://nodejs.org |
| npm | 10+ | Included with Node.js |
| Docker (optional) | 24+ | Easiest way to run Postgres + Redis + Meilisearch locally |

---

## Quick Start (Mock Mode — no backend needed)

```bash
# 1. Clone the repo
git clone https://github.com/Avishka-4/slbooking.git
cd slbooking

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Set `NEXT_PUBLIC_DEV_MOCK=true` in `.env.local`.  
All API calls return local mock data — no PostgreSQL, Redis, or Meilisearch needed.

---

## Full Stack Setup (Real Backend)

### 1. Run services with Docker

The repo includes a `docker-compose.yml` that starts all local services:

```bash
docker compose up -d
```

This starts:
- **PostgreSQL 16** on port `5432`
- **Redis 7** on port `6379`
- **Meilisearch v1.7** on port `7700`

---

### 2. Configure environment

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_DEV_MOCK=false
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3000

DATABASE_URL=postgresql://postgres:password@localhost:5432/slbooking

REDIS_URL=redis://localhost:6379

MEILISEARCH_HOST=http://localhost:7700
MEILISEARCH_API_KEY=your_meilisearch_master_key

AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_S3_BUCKET=slbooking-uploads

JWT_SECRET=replace_with_32_plus_char_random_string

ADMIN_EMAIL=slbooking.lk@gmail.com
ADMIN_PASSWORD=change-me
```

---

### 3. Run database migrations

```bash
npm run migrate
```

Applies all SQL files in `migrations/` in order.

---

### 4. Seed admin user and ad packages

```bash
npm run seed
```

Creates:
- Admin user: `ADMIN_EMAIL` / `ADMIN_PASSWORD`
- 6 default ad packages

---

### 5. Start the dev server

```bash
npm run dev
```

App runs at **http://localhost:3000**.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run migrate` | Apply pending database migrations |
| `npm run seed` | Seed admin user + ad packages |

---

## Project Structure

```
├── .github/workflows/
│   ├── ci.yml                 # Build check — runs on every push
│   └── deploy.yml             # Triggers Vercel deploy after CI passes on main
├── app/api/                   # Next.js API routes (backend)
│   ├── auth/                  # register, login, logout, refresh, me
│   ├── users/                 # profile get/update
│   ├── listings/              # CRUD — all 6 categories
│   ├── conversations/         # chat list + messages (REST polling)
│   ├── payments/              # payment records
│   ├── admin/                 # admin endpoints
│   ├── likes/                 # saved listings
│   ├── reviews/               # listing reviews
│   ├── search/                # Meilisearch + PG FTS fallback
│   ├── packages/              # ad packages
│   └── upload/presign/        # S3 presigned PUT URLs
├── src/app/
│   ├── components/            # Shared UI components
│   ├── contexts/              # AuthContext, AdminContext
│   ├── lib/
│   │   ├── db.ts              # PostgreSQL pool
│   │   ├── redis.ts           # Redis client (optional)
│   │   ├── search.ts          # Meilisearch client
│   │   ├── s3.ts              # S3 presigned uploads
│   │   ├── jwt.ts             # JWT sign/verify (jose)
│   │   ├── tokens.ts          # Refresh token utilities
│   │   ├── auth.ts            # getAuth() helper
│   │   └── apiClient.ts       # Frontend fetch wrapper
│   └── pages/                 # Page components
├── migrations/                # SQL migration files (run in order)
├── scripts/                   # migrate.ts, seed.ts
├── docs/                      # Developer documentation
├── docker-compose.yml         # Local dev services
└── middleware.ts              # JWT route protection
```

---

## Environment Variable Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_DEV_MOCK` | Dev only | `true` to use mock data, skip real API |
| `NEXT_PUBLIC_APP_URL` | Both | Public base URL; `/api/auth/google/callback` on this exact origin must be registered with Google |
| `NEXT_PUBLIC_API_URL` | Both | API base URL (same as app URL on Vercel) |
| `DATABASE_URL` | Production | PostgreSQL connection string |
| `REDIS_URL` | Mobile Google login | Redis connection string; mobile OAuth state, rate limits and one-time codes fail closed without it |
| `GOOGLE_CLIENT_ID` | Google login | Google OAuth web client ID |
| `GOOGLE_CLIENT_SECRET` | Google login | Google OAuth web client secret; server environment only |
| `MOBILE_AUTH_REDIRECT_URIS` | Optional | Comma-separated additional exact mobile redirect URIs; `slbooking://auth/callback` is always allowed |
| `MEILISEARCH_HOST` | Optional | Meilisearch base URL |
| `MEILISEARCH_API_KEY` | Optional | Meilisearch master key |
| `AWS_REGION` | Production | S3 + SES region |
| `AWS_ACCESS_KEY_ID` | Production | AWS credentials |
| `AWS_SECRET_ACCESS_KEY` | Production | AWS credentials |
| `AWS_S3_BUCKET` | Production | S3 bucket name |
| `SES_REGION` | Production | SES region (usually same as `AWS_REGION`) |
| `SES_FROM_EMAIL` | Production | Sender address verified in SES |
| `JWT_SECRET` | Production | Min 32-char secret |
| `ADMIN_EMAIL` | Seed only | Initial admin account email |
| `ADMIN_PASSWORD` | Seed only | Initial admin account password |

---

## Production Deployment

Production runs on **Vercel + AWS managed services**.  
See [HOSTING.md](../HOSTING.md) for the full setup guide including:
- Vercel project configuration
- Neon (PostgreSQL), Upstash (Redis), Meilisearch Cloud setup
- AWS SES email setup
- GitHub Actions CI/CD configuration
- Environment variables checklist
- Cost estimates
