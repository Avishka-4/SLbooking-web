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

## Phase 1 — Core Infrastructure (Backend)

These items are prerequisites for everything else. Currently the app runs on `localStorage` mock data with a pass-through middleware.

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 1.1 | Set up PostgreSQL database (schema from `docs/DATABASE.md`) | 🔴 | ⏳ | `supabase/setup.sql` exists — needs migration run |
| 1.2 | Wire up Supabase client / PostgreSQL connection pooling | 🔴 | ⏳ | Replace all `localStorage` reads/writes |
| 1.3 | Implement JWT auth in `middleware.ts` | 🔴 | ⏳ | Currently a pass-through; no route protection |
| 1.4 | Build `/api/auth/*` routes (register, login, logout, refresh, reset-password) | 🔴 | ⏳ | Documented in `docs/API.md` |
| 1.5 | Build `/api/users/*` routes (get profile, update profile) | 🔴 | ⏳ | |
| 1.6 | Set up Redis (caching + pub/sub for Socket.IO) | 🟡 | ⏳ | Required for real-time chat and response caching |
| 1.7 | Set up Meilisearch and index listings | 🟡 | ⏳ | Needed for full-text search with filters |
| 1.8 | Connect Amazon S3 for image and document uploads | 🟡 | ⏳ | Listing images, profile photos, avatars |

---

## Phase 2 — Listings & Marketplace

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 2.1 | `/api/listings` CRUD endpoints (create, read, update, delete) | 🔴 | ⏳ | All 6 categories: Rentals, Lifestyle, Tutoring, Businesses, Lands, Vehicles |
| 2.2 | Image upload flow — S3 presigned URLs from listing forms | 🔴 | ⏳ | Currently no real upload |
| 2.3 | District-based nearest search algorithm | 🟡 | ⏳ | Districts data is ready in `src/app/utils/districts.ts` |
| 2.4 | Meilisearch-powered search with district + category + price filters | 🟡 | ⏳ | |
| 2.5 | Listing approval workflow (admin approves before going live) | 🟡 | ⏳ | |
| 2.6 | Listing expiry enforcement via database (replace localStorage timer) | 🔴 | ⏳ | Rental/Lifestyle/Business/Land/Vehicle: ad payment duration; Tutoring: subscription |
| 2.7 | Saved / liked posts persisted to database | 🟡 | ⏳ | Currently `localStorage` only |
| 2.8 | Businesses, Lands, Vehicles market pages — content + filters | 🟡 | ⏳ | Pages exist but likely placeholder |

---

## Phase 3 — Payments

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 3.1 | Integrate a real payment gateway (e.g., PayHere for LKR) | 🔴 | ⏳ | Ad pricing page + tutoring subscription pages exist with mock |
| 3.2 | Payment verification webhooks | 🔴 | ⏳ | Must verify before activating listing / subscription |
| 3.3 | Payment history stored in DB + shown in `/profile/payments` | 🟡 | ⏳ | Page exists, needs real data |
| 3.4 | Refund / cancellation flow | 🟢 | ⏳ | |
| 3.5 | Invoice / receipt generation (PDF or email) | 🟢 | ⏳ | |

---

## Phase 4 — Reviews & Trust

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 4.1 | Migrate review data from `localStorage` → PostgreSQL | 🔴 | ⏳ | Review system is complete UI-wise |
| 4.2 | Payment ID verification against real transaction records | 🔴 | ⏳ | Currently checks localStorage |
| 4.3 | Admin review moderation panel (flag, hide, delete) | 🟡 | ⏳ | |
| 4.4 | Email notification when a review is received | 🟢 | ⏳ | |

---

## Phase 5 — Messaging (Real-time Chat)

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 5.1 | Set up Socket.IO server (port 3001) with Redis adapter | 🟡 | ⏳ | Architecture documented in `docs/ARCHITECTURE.md` |
| 5.2 | Build chat API routes (`/api/messages/*`) | 🟡 | ⏳ | Messages page exists at `/messages` |
| 5.3 | Persist message history to PostgreSQL | 🟡 | ⏳ | |
| 5.4 | Connect `/app/messages/page.tsx` to live Socket.IO | 🟡 | ⏳ | |
| 5.5 | Unread message badge / notification indicator | 🟢 | ⏳ | |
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
| 7.1 | Admin authentication guard (role-based access control) | 🔴 | ⏳ | `/app/admin/dashboard` has no auth guard currently |
| 7.2 | Listing approval / rejection from admin dashboard | 🔴 | ⏳ | |
| 7.3 | User management (ban, verify, view history) | 🟡 | ⏳ | |
| 7.4 | Payment verification and manual override | 🟡 | ⏳ | |
| 7.5 | Ad expiry date control (set/extend per listing) | 🟡 | ⏳ | UI note "Admin controlled" already shown to users |
| 7.6 | Review moderation queue | 🟡 | ⏳ | |
| 7.7 | Platform analytics dashboard (signups, listings, revenue) | 🟢 | ⏳ | |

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
| 9.1 | Configure Nginx reverse proxy (port 3000 + 3001) | 🔴 | ⏳ | Documented in architecture |
| 9.2 | SSL certificate via Let's Encrypt / Certbot | 🔴 | ⏳ | |
| 9.3 | Environment variable management (`.env.production`) | 🔴 | ⏳ | |
| 9.4 | CI/CD pipeline (GitHub Actions — build, test, deploy) | 🟡 | ⏳ | |
| 9.5 | PgBouncer connection pooling for PostgreSQL | 🟡 | ⏳ | Recommended in architecture docs |
| 9.6 | Redis setup and Meilisearch setup on VPS | 🟡 | ⏳ | |
| 9.7 | Logging and error monitoring (e.g., Sentry) | 🟢 | ⏳ | |
| 9.8 | Automated database backups | 🟡 | ⏳ | |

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
- Supabase schema file (`supabase/setup.sql`)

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

*Last updated: 2026-05-19*
