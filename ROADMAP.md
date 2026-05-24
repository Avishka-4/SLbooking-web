# SLbooking — Project Roadmap

Sri Lanka's premier booking and marketplace platform.  
This document tracks pending work, priority, and status across all layers of the stack.

---

## Status Legend

| Symbol | Meaning |
|--------|---------|
| ✅ | Done |
| 🚧 | In Progress |
| ⏳ | Pending |
| 🔴 | Blocking / High Priority |
| 🟡 | Medium Priority |
| 🟢 | Low Priority / Nice-to-have |

---

## Phase 1 — Core Infrastructure (Backend) ✅

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 1.1 | Set up PostgreSQL database (schema from `docs/DATABASE.md`) | 🔴 | ✅ | `migrations/001_initial_schema.sql` — run with `npm run migrate` |
| 1.2 | Wire up PostgreSQL connection pooling | 🔴 | ✅ | `src/app/lib/db.ts` — pg Pool singleton, reused across hot reloads |
| 1.3 | Implement JWT auth in `middleware.ts` | 🔴 | ✅ | Protects `/profile`, `/create-listing`, `/edit-listing`, `/messages`, `/ad-payment`, `/admin/dashboard` |
| 1.4 | Build `/api/auth/*` routes (register, login, logout, refresh, reset-password, me) | 🔴 | ✅ | httpOnly cookies, bcrypt passwords, refresh token rotation |
| 1.5 | Build `/api/users/*` routes (get profile, update profile) | 🔴 | ✅ | `GET /api/users/:id`, `PATCH /api/users/me` |
| 1.6 | Set up Redis (caching + pub/sub for Socket.IO) | 🟡 | ✅ | `src/app/lib/redis.ts` — lazy connect, graceful fallback if unavailable |
| 1.7 | Set up Meilisearch and index listings | 🟡 | ✅ | `src/app/lib/search.ts` — sync helpers ready; index on listing create/update |
| 1.8 | Connect Amazon S3 for image and document uploads | 🟡 | ✅ | `src/app/lib/s3.ts` + `POST /api/upload/presign` — pre-signed PUT URLs |

---

## Phase 2 — Listings & Marketplace ✅ (mostly)

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 2.1 | `/api/listings` CRUD endpoints (create, read, update, delete) | 🔴 | ✅ | All 6 categories in transaction; category-specific tables populated |
| 2.2 | Image upload flow — S3 presigned URLs from listing forms | 🔴 | ✅ | All 6 `Create*.tsx` forms call `/api/upload/presign` before submitting |
| 2.3 | District-based nearest search algorithm | 🟡 | ⏳ | Current search is filter-by-district; geospatial nearest not yet implemented |
| 2.4 | Meilisearch-powered search with district + category filters | 🟡 | ✅ | `GET /api/search` — Meilisearch primary, PostgreSQL FTS fallback |
| 2.5 | Listing approval workflow (admin approves before going live) | 🟡 | ⏳ | Admin can change status via API; no dedicated approval queue UI yet |
| 2.6 | Listing expiry enforcement via database | 🔴 | ✅ | Payment POST auto-activates listing, sets `expires_at` from package `duration_days` |
| 2.7 | Saved / liked posts persisted to database | 🟡 | ✅ | `GET/POST /api/likes` — replaces localStorage |
| 2.8 | Businesses, Lands, Vehicles market pages — content + filters | 🟡 | ⏳ | API exists; frontend market pages still show placeholder UI |

---

## Phase 3 — Payments

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 3.1 | Bank transfer + payment slip upload flow | 🔴 | ✅ | `AdPayment.tsx` uploads slip to S3; `POST /api/payments` stores `slip_url`, status=`pending_verification`; admin verifies via `PATCH /api/admin/payments` |
| 3.2 | Admin payment verification endpoint | 🔴 | ✅ | `GET/PATCH /api/admin/payments` — list slips, verify (activates listing) or reject |
| 3.3 | Payment history stored in DB + shown in `/profile/payments` | 🟡 | 🚧 | `GET /api/payments` done; profile page not yet wired to API |
| 3.4 | Refund / cancellation flow | 🟢 | ⏳ | |
| 3.5 | Invoice / receipt generation (PDF or email) | 🟢 | ⏳ | |

---

## Phase 4 — Reviews & Trust

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 4.1 | Migrate review data from `localStorage` → PostgreSQL | 🔴 | ✅ | `POST /api/reviews`, `DELETE /api/reviews/[id]`; prevents self-review + duplicates |
| 4.2 | Payment ID verification against real transaction records | 🔴 | ⏳ | `payment_ref` accepted but not cross-checked against `payments` table |
| 4.3 | Admin review moderation panel (flag, hide, delete) | 🟡 | ⏳ | |
| 4.4 | Email notification when a review is received | 🟢 | ⏳ | |

---

## Phase 5 — Messaging (Real-time Chat) ✅

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 5.1 | Real-time messaging — REST polling (no WebSocket) | 🟡 | ✅ | `Messages.tsx` polls `GET /api/conversations/[id]/messages?since=` every 4 s; Supabase fully removed |
| 5.2 | Build chat API routes | 🟡 | ✅ | `GET/POST /api/conversations`, `GET/POST /api/conversations/[id]/messages?since=&before=` |
| 5.3 | Persist messages to PostgreSQL | 🟡 | ✅ | POST saves message to DB; polling picks it up on the other side within 4 s |
| 5.4 | ~~Supabase Realtime config~~ | — | ❌ | Removed — Supabase dropped from project entirely; no external credentials needed |
| 5.5 | Unread message badge / notification indicator | 🟢 | 🚧 | Unread count returned in `GET /api/conversations`; badge UI not wired yet |
| 5.6 | Message search | 🟢 | ⏳ | |

---

## Phase 6 — Notifications & Emails

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 6.1 | Transactional email service (e.g., Resend / SendGrid) | 🟡 | ⏳ | |
| 6.2 | Password reset email (forgot-password page exists) | 🔴 | ⏳ | Route exists but email not sent |
| 6.3 | Listing expiry reminder emails (30 days, 7 days before) | 🟡 | ⏳ | |
| 6.4 | Tutoring subscription expiry reminders | 🟡 | ⏳ | |
| 6.5 | Welcome email on registration | 🟢 | ⏳ | |
| 6.6 | Booking confirmation email | 🟢 | ⏳ | |

---

## Phase 7 — Admin Panel

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 7.1 | Admin authentication guard (role-based access control) | 🔴 | 🚧 | Middleware protects `/admin/dashboard` via JWT role check; AdminContext still uses mock login |
| 7.2 | Listing approval / rejection from admin dashboard | 🔴 | ✅ | `PATCH /api/admin/listings` — update status + is_featured in bulk |
| 7.3 | User management (ban, verify, view history) | 🟡 | ✅ | `GET/PATCH /api/admin/users` — update role, is_verified; search by name/email |
| 7.4 | Payment verification and manual override | 🟡 | ⏳ | |
| 7.5 | Ad expiry date control (set/extend per listing) | 🟡 | ✅ | Admin PATCH can set `expires_at` on any listing |
| 7.6 | Review moderation queue | 🟡 | ⏳ | |
| 7.7 | Platform analytics dashboard (signups, listings, revenue) | 🟢 | ✅ | `GET /api/admin/stats` — live user count, listings, revenue, category + district breakdown |

---

## Phase 8 — Quality & Testing

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 8.1 | Write Playwright E2E tests for critical flows (auth, booking, payment) | 🟡 | ⏳ | Playwright listed in tech stack, no tests written yet |
| 8.2 | Unit tests for utility functions (districts, date helpers, etc.) | 🟢 | ⏳ | |
| 8.3 | API route integration tests | 🟡 | ⏳ | |
| 8.4 | Accessibility audit (WCAG 2.1 AA) | 🟢 | ⏳ | |
| 8.5 | Performance audit (Lighthouse, Core Web Vitals) | 🟢 | ⏳ | |

---

## Phase 9 — DevOps & Deployment

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 9.1 | ~~Nginx reverse proxy~~ | — | ❌ | Not needed — hosting moved to Vercel; Vercel handles SSL, CDN, and routing |
| 9.2 | SSL certificate | 🔴 | ✅ | Automatic via Vercel (Let's Encrypt managed); custom domain configured in Vercel dashboard |
| 9.3 | Environment variable management | 🔴 | ✅ | Dev: `.env.local`; Production: Vercel → project → Settings → Environment Variables |
| 9.4 | CI/CD pipeline (GitHub Actions — build + deploy) | 🟡 | ✅ | `.github/workflows/ci.yml` (build check on every push); `.github/workflows/deploy.yml` (triggers Vercel on main merge) |
| 9.5 | Connection pooling for PostgreSQL | 🟡 | ✅ | Neon serverless driver handles pooling automatically; no PgBouncer needed |
| 9.6 | Local dev environment via Docker Compose | 🔴 | ✅ | `docker-compose.yml` runs PostgreSQL 16 + Redis 7 + Meilisearch v1.7; `npm run migrate` seeds schema |
| 9.7 | Managed services in production | 🟡 | 🚧 | Neon (PostgreSQL) + Upstash (Redis) + Meilisearch Cloud — see `HOSTING.md` Phase H1 |
| 9.8 | Logging and error monitoring (Sentry) | 🟢 | ⏳ | HOSTING.md Phase H4 |
| 9.9 | Automated database backups | 🟡 | ⏳ | Neon has daily backups on free tier; HOSTING.md Phase H4 |

---

## Phase 10 — Mobile App

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 10.1 | Scaffold React Native project | 🟢 | ⏳ | Listed in tech stack, not started |
| 10.2 | Auth screens (login, register, forgot password) | 🟢 | ⏳ | |
| 10.3 | Browse and search listings | 🟢 | ⏳ | |
| 10.4 | Listing detail + booking flow | 🟢 | ⏳ | |
| 10.5 | Push notifications | 🟢 | ⏳ | |
| 10.6 | App Store + Play Store submission | 🟢 | ⏳ | |

---

## Phase 11 — Internationalisation

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 11.1 | Set up `next-intl` or `i18next` | 🟢 | ⏳ | |
| 11.2 | Sinhala (si) translations | 🟢 | ⏳ | |
| 11.3 | Tamil (ta) translations | 🟢 | ⏳ | |
| 11.4 | Locale-aware date and currency formatting | 🟢 | ⏳ | |

---

## Already Completed ✅

- District-based filtering (all 25 Sri Lanka districts, grouped by province)
- Review management system (add, delete, rating recalculation, buyer/seller views)
- Mandatory profile gate (Name + Phone required before booking)
- Tutoring subscription UI (6-month / 1-year plans, countdown timer, progress bar)
- Admin-only expiry control display on host dashboard
- All main page routes and UI shells (market, profile, admin, messages, blogs, FAQs, support)
- Tech stack and architecture documentation (`docs/`)
- Full Phase 1 backend infrastructure (PostgreSQL schema, JWT auth, all `/api/auth/*` + `/api/users/*` routes, Redis, Meilisearch, S3 clients)
- Local dev Docker Compose stack (PostgreSQL + Redis + Meilisearch) — `docker compose up -d` then `npm run migrate`
- Google Maps replaced with free link-to-maps approach — `MapEmbed.tsx` opens Google Maps in a new tab, no API key or billing required
- `.env.production` created with all production placeholders documented

---

## Suggested Order of Work

```
Phase 1 (DB + Auth)  →  Phase 2 (Listings)  →  Phase 3 (Payments)
        ↓
Phase 4 (Reviews)  →  Phase 5 (Chat)  →  Phase 6 (Emails)
        ↓
Phase 7 (Admin)  →  Phase 8 (Testing)  →  Phase 9 (Deploy)
        ↓
Phase 10 (Mobile)  →  Phase 11 (i18n)
```

Phases 1–3 must be completed before the platform can handle any real transactions.  
Phases 4–7 can run in parallel once Phase 1 is done.  
Phases 8–9 should be ongoing alongside feature work, not left to the end.

---

*Last updated: 2026-05-24 — Supabase removed; messaging switched to REST polling (4 s interval); CI/CD live on GitHub Actions; hosting moved to Vercel + AWS managed services (see HOSTING.md)*
