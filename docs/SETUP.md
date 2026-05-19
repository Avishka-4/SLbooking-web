# Development Setup

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 20+ | https://nodejs.org |
| pnpm | 9+ | `npm i -g pnpm` |
| PostgreSQL | 16+ | https://postgresql.org |
| Redis | 7+ | https://redis.io |
| Meilisearch | 1.x | https://meilisearch.com |
| Docker (optional) | 24+ | Easiest way to run Postgres + Redis + Meilisearch |

---

## Quick Start (Mock Mode — no backend needed)

```bash
# 1. Clone the repo
git clone https://github.com/your-org/slbooking.git
cd slbooking

# 2. Install dependencies
pnpm install

# 3. Start the dev server
pnpm dev
```

`NEXT_PUBLIC_DEV_MOCK=true` is set in `.env.local` by default.  
All API calls return local mock data — no PostgreSQL, Redis, or Meilisearch needed.

---

## Full Stack Setup

### 1. Run services with Docker

```yaml
# docker-compose.yml  (create this in the repo root)
version: '3.9'
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: slbooking
      POSTGRES_USER: slb
      POSTGRES_PASSWORD: slbpass
    ports:
      - "5432:5432"
    volumes:
      - pg_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  meilisearch:
    image: getmeili/meilisearch:v1.9
    environment:
      MEILI_MASTER_KEY: local_master_key
    ports:
      - "7700:7700"
    volumes:
      - meili_data:/meili_data

volumes:
  pg_data:
  meili_data:
```

```bash
docker-compose up -d
```

---

### 2. Configure environment

Copy `.env.local` and fill in real values:

```bash
cp .env.local .env.local.full
```

Edit `.env.local.full`:

```env
NEXT_PUBLIC_DEV_MOCK=false

DATABASE_URL=postgresql://slb:slbpass@localhost:5432/slbooking

REDIS_URL=redis://localhost:6379

MEILISEARCH_HOST=http://localhost:7700
MEILISEARCH_API_KEY=local_master_key

AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_S3_BUCKET=slbooking-uploads

JWT_SECRET=replace_with_32_plus_char_random_string

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Then:
```bash
cp .env.local.full .env.local
```

---

### 3. Run database migrations

```bash
# Apply schema (run the SQL in docs/DATABASE.md, or use your migration tool)
psql $DATABASE_URL -f migrations/001_initial_schema.sql
```

> Migrations live in `migrations/` using plain SQL files named `NNN_description.sql`.  
> Run them in order. A simple migration runner script is at `scripts/migrate.ts`.

---

### 4. Seed test data (optional)

```bash
pnpm seed
```

Creates:
- 2 test users: `user@test.com / password123` and `admin@test.com / password123`
- 30 sample listings across all categories and districts

---

### 5. Start everything

```bash
# Terminal 1 — Next.js web app
pnpm dev

# Terminal 2 — Socket.IO server (once implemented)
pnpm dev:socket
```

App runs at **http://localhost:3000**.

---

## Project Structure

```
.
├── app/                        # Next.js 15 App Router pages
│   ├── (auth)/                 # Auth route group (login, register)
│   ├── (marketing)/            # Public pages (home, market, services)
│   ├── profile/                # Protected profile pages
│   ├── admin/                  # Admin dashboard
│   └── api/                    # API Routes (backend)
│       ├── auth/
│       ├── listings/
│       ├── search/
│       ├── messages/
│       ├── payments/
│       └── upload/
├── src/app/
│   ├── components/             # Shared React components
│   ├── contexts/               # React Context providers
│   ├── hooks/                  # Custom hooks
│   ├── lib/
│   │   └── apiClient.ts        # HTTP client (fetch wrapper)
│   └── utils/                  # Helpers (districts, formatting)
├── docs/                       # Developer documentation
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   ├── API.md
│   └── SETUP.md
├── migrations/                 # SQL migration files
├── public/                     # Static assets
├── middleware.ts               # Next.js middleware (JWT check)
├── .env.local                  # Environment variables
└── package.json
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start Next.js dev server |
| `pnpm build` | Production build |
| `pnpm start` | Start production server |
| `pnpm lint` | ESLint |
| `pnpm seed` | Seed test data |
| `pnpm test` | Run Playwright e2e tests |

---

## VPS Production Deployment

### Nginx config

```nginx
server {
    listen 80;
    server_name slbooking.lk www.slbooking.lk;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name slbooking.lk www.slbooking.lk;

    ssl_certificate     /etc/letsencrypt/live/slbooking.lk/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/slbooking.lk/privkey.pem;

    # Static Next.js assets — served directly, no proxying
    location /_next/static/ {
        alias /var/www/slbooking/.next/static/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Socket.IO
    location /socket.io/ {
        proxy_pass         http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade $http_upgrade;
        proxy_set_header   Connection "upgrade";
        proxy_set_header   Host $host;
    }

    # Next.js app
    location / {
        proxy_pass         http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header   Host $host;
        proxy_set_header   X-Real-IP $remote_addr;
        proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto https;
    }
}
```

### PM2 process manager

```bash
# Install PM2
npm i -g pm2

# Start Next.js
pm2 start "pnpm start" --name slbooking-web

# Start Socket.IO server
pm2 start "node dist/socket.js" --name slbooking-socket

# Save process list and enable auto-restart on reboot
pm2 save
pm2 startup
```

### SSL (Let's Encrypt)

```bash
certbot --nginx -d slbooking.lk -d www.slbooking.lk
```

---

## Environment Variable Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_DEV_MOCK` | Dev only | `true` to bypass real API calls |
| `DATABASE_URL` | Production | PostgreSQL connection string |
| `REDIS_URL` | Production | Redis connection string |
| `MEILISEARCH_HOST` | Production | Meilisearch base URL |
| `MEILISEARCH_API_KEY` | Production | Meilisearch master key |
| `AWS_REGION` | Production | S3 region |
| `AWS_ACCESS_KEY_ID` | Production | S3 credentials |
| `AWS_SECRET_ACCESS_KEY` | Production | S3 credentials |
| `AWS_S3_BUCKET` | Production | S3 bucket name |
| `JWT_SECRET` | Production | Min 32-char secret for JWT signing |
| `NEXT_PUBLIC_APP_URL` | Both | Public base URL of the app |
