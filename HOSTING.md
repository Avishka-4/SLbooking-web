# SLbooking — Hosting Roadmap

Plan: **Vercel** for the Next.js app + **AWS** for backend services.  
Start free, scale up as the platform grows.

---

## Architecture Overview

```
Users
  │
  ▼
Vercel (Next.js app + API routes)
  │
  ├── AWS S3          — image & document storage          [already configured]
  ├── AWS SES         — transactional emails
  ├── Neon            — PostgreSQL database               [free → migrate to RDS later]
  ├── Upstash         — Redis cache                       [free → migrate to ElastiCache later]
  └── Meilisearch Cloud — listing search                  [free tier]
```

---

## Status Legend

| Symbol | Meaning |
|--------|---------|
| ✅ | Done |
| 🚧 | In Progress |
| ⏳ | Pending |
| 🔴 | Must do before launch |
| 🟡 | Do soon after launch |
| 🟢 | Scale-up / optional |

---

## Phase H1 — Launch Setup (Free Tier)

Everything here is free or near-free. Complete before going live.

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| H1.1 | Create Vercel account and import GitHub repo | 🔴 | ⏳ | vercel.com/new — detects Next.js automatically |
| H1.2 | Disable Vercel auto-builds (GitHub Actions controls deploy) | 🔴 | ⏳ | Vercel dashboard → project → Settings → Git → uncheck auto-deploy |
| H1.3 | Create Neon PostgreSQL database | 🔴 | ⏳ | neon.tech — free 0.5 GB; copy `DATABASE_URL` |
| H1.4 | Run database migrations against Neon | 🔴 | ⏳ | Update `.env.local` with Neon URL then `npm run migrate` |
| H1.5 | Create Upstash Redis instance | 🟡 | ⏳ | upstash.com — free 10k req/day; copy `REDIS_URL` |
| H1.6 | Create Meilisearch Cloud project | 🟡 | ⏳ | cloud.meilisearch.com — free 100k docs / 10k searches per month |
| H1.7 | Verify AWS S3 bucket and IAM credentials work | 🔴 | ⏳ | Already coded; test presign endpoint with production credentials |
| H1.8 | Add all environment variables to Vercel | 🔴 | ⏳ | Vercel dashboard → project → Settings → Environment Variables (see checklist below) |
| H1.9 | Add GitHub Secrets for CI/CD | 🔴 | ⏳ | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AMPLIFY_APP_ID` |
| H1.10 | Trigger first production deploy and verify it loads | 🔴 | ⏳ | Push to main → GitHub Actions CI → deploy |
| H1.11 | Set up custom domain on Vercel | 🟡 | ⏳ | Vercel → project → Settings → Domains → add `slbooking.lk` |

---

## Phase H2 — Email (AWS SES)

Required for password reset, listing expiry reminders, and booking confirmations (ROADMAP Phase 6).

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| H2.1 | Verify sender domain in AWS SES | 🔴 | ⏳ | SES → Verified identities → add `slbooking.lk`; add DNS TXT records |
| H2.2 | Move SES out of sandbox mode | 🔴 | ⏳ | AWS support request — required to email non-verified addresses |
| H2.3 | Add SES credentials to Vercel env vars | 🔴 | ⏳ | `SES_REGION`, `SES_FROM_EMAIL` — uses same `AWS_ACCESS_KEY_ID` |
| H2.4 | Wire SES into password reset API route | 🔴 | ⏳ | ROADMAP 6.2 — route exists, email not sent yet |
| H2.5 | Wire SES into listing expiry reminder cron | 🟡 | ⏳ | ROADMAP 6.3 — use Vercel Cron Jobs (vercel.json) |

---

## Phase H3 — Scale Up (When Traffic Grows)

Migrate from free-tier services to AWS-managed infrastructure when Neon / Upstash limits are hit.

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| H3.1 | Migrate PostgreSQL from Neon → AWS RDS (Postgres 16) | 🟢 | ⏳ | pg_dump from Neon, restore to RDS; update `DATABASE_URL` in Vercel |
| H3.2 | Add PgBouncer connection pooler in front of RDS | 🟢 | ⏳ | RDS Proxy or self-hosted PgBouncer on EC2 |
| H3.3 | Migrate Redis from Upstash → AWS ElastiCache | 🟢 | ⏳ | Update `REDIS_URL`; ElastiCache needs VPC — use Vercel integration or keep Upstash |
| H3.4 | Move Meilisearch to self-hosted EC2 if Cloud limits hit | 🟢 | ⏳ | t3.small EC2 + Docker; already have docker-compose for this |
| H3.5 | Add CloudFront CDN in front of S3 for faster image delivery | 🟢 | ⏳ | Create CloudFront distribution → update S3 URLs in app |
| H3.6 | Set up AWS Route 53 for DNS management | 🟢 | ⏳ | Transfer domain DNS to Route 53 for latency routing |
| H3.7 | Enable Vercel Pro for higher limits | 🟢 | ⏳ | $20/mo — needed if > 100GB bandwidth or > 12 serverless function regions |

---

## Phase H4 — Monitoring & Reliability

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| H4.1 | Set up Sentry for error monitoring | 🟡 | ⏳ | ROADMAP 9.8 — free tier covers small apps |
| H4.2 | Enable Vercel Analytics | 🟡 | ⏳ | Built-in, free — Core Web Vitals per page |
| H4.3 | Set up AWS CloudWatch alarms for RDS and S3 | 🟢 | ⏳ | Alert on high CPU, storage, error rate |
| H4.4 | Automate PostgreSQL backups to S3 | 🟡 | ⏳ | ROADMAP 9.9 — `pg_dump` via GitHub Actions cron or RDS automated backups |
| H4.5 | Uptime monitoring (UptimeRobot or Better Uptime) | 🟡 | ⏳ | Free tier; pings your domain every minute |

---

## Environment Variables Checklist

Add all of these to **Vercel → project → Settings → Environment Variables**.

### Database
```
DATABASE_URL=postgresql://user:pass@host/slbooking
```

### Redis
```
REDIS_URL=redis://default:pass@host:6379
```

### Meilisearch
```
MEILISEARCH_HOST=https://your-instance.meilisearch.io
MEILISEARCH_API_KEY=your_api_key
```

### AWS (S3 + SES)
```
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=ap-south-1
AWS_S3_BUCKET=slbooking-uploads
```

### Auth
```
JWT_SECRET=long_random_string_min_32_chars
JWT_REFRESH_SECRET=another_long_random_string
```

### App
```
NEXT_PUBLIC_APP_URL=https://slbooking.lk
NEXT_PUBLIC_API_URL=https://slbooking.lk
NEXT_PUBLIC_DEV_MOCK=false
NEXT_PUBLIC_SUPPORT_EMAIL=slbooking.lk@gmail.com
NEXT_PUBLIC_SUPPORT_PHONE=+94XXXXXXXXX
NEXT_PUBLIC_SUPPORT_ADDRESS=Colombo, Sri Lanka
NEXT_PUBLIC_SOCIAL_FACEBOOK=https://facebook.com/slbooking
NEXT_PUBLIC_SOCIAL_INSTAGRAM=https://instagram.com/slbooking
NEXT_PUBLIC_SOCIAL_TWITTER=https://twitter.com/slbooking
```

### Email (SES)
```
SES_REGION=ap-south-1
SES_FROM_EMAIL=slbooking.lk@gmail.com
```

---

## Cost Estimate

### Launch (Phase H1 — free tier)
| Service | Cost |
|---------|------|
| Vercel Hobby | Free |
| Neon PostgreSQL | Free (0.5 GB) |
| Upstash Redis | Free (10k req/day) |
| Meilisearch Cloud | Free (100k docs) |
| AWS S3 | ~$0–2/mo |
| AWS SES | $0.10 per 1k emails |
| **Total** | **~$0–5/mo** |

### Growth (Phase H3 — paid tier)
| Service | Cost |
|---------|------|
| Vercel Pro | $20/mo |
| AWS RDS db.t3.micro | ~$15/mo |
| AWS ElastiCache cache.t3.micro | ~$15/mo |
| Meilisearch Cloud Team | $30/mo |
| AWS S3 + CloudFront | ~$5–20/mo |
| **Total** | **~$85–100/mo** |

---

## Suggested Order of Work

```
H1 (Launch setup)  →  H2 (Email / SES)
         ↓
H4 (Monitoring)  →  H3 (Scale up when needed)
```

Complete all of H1 before going live.  
H2 is needed before marketing to real users (password reset must work).  
H3 and H4 can wait until traffic justifies the cost.

---

*Last updated: 2026-05-24 — Initial hosting plan: Vercel + AWS services*
