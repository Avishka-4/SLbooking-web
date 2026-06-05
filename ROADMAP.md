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
| 1.5 | Build `/api/users/*` routes (get profile, update profile, search) | 🔴 | ✅ | `GET /api/users/:id`, `PATCH /api/users/me`, `GET /api/users/search?q=` |
| 1.6 | Set up Redis (caching + pub/sub for Socket.IO) | 🟡 | ✅ | `src/app/lib/redis.ts` — lazy connect, graceful fallback if unavailable |
| 1.7 | Set up Meilisearch and index listings | 🟡 | ✅ | `src/app/lib/search.ts` — sync helpers ready; index on listing create/update |
| 1.8 | Connect Amazon S3 for image and document uploads | 🟡 | ✅ | `src/app/lib/s3.ts` + `POST /api/upload/presign` + `POST /api/upload/message` — pre-signed PUT URLs and server-side buffer upload |
| 1.9 | Email verification OTP — expose `is_verified` from `/api/auth/me` | 🟡 | ✅ | `is_verified` returned in auth response; profile page uses it for verified badge |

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
| 4.5 | Real email verification OTP flow on profile page | 🟡 | ✅ | `POST /api/auth/verify-email` sends 6-digit OTP; `POST /api/auth/verify-email/confirm` marks `is_verified=true`; profile page shows verified badge + inline OTP input |

---

## Phase 5 — Messaging (Real-time Chat) ✅

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 5.1 | Real-time messaging — REST polling (no WebSocket) | 🟡 | ✅ | `Messages.tsx` polls `GET /api/conversations/[id]/messages?since=` every 4 s |
| 5.2 | Build chat API routes | 🟡 | ✅ | `GET/POST /api/conversations`, `GET/POST /api/conversations/[id]/messages?since=&before=` |
| 5.3 | Persist messages to PostgreSQL | 🟡 | ✅ | Direct `INSERT INTO messages` — no stored procedure dependency |
| 5.4 | Unread message badge / notification indicator | 🟢 | ✅ | Unread count returned in `GET /api/conversations`; badge shown in conversation list |
| 5.5 | Message search | 🟢 | ⏳ | |
| 5.6 | Find users to message by name or email (no User ID required) | 🔴 | ✅ | `GET /api/users/search?q=` searched from sidebar — no dialog or User ID field; results appear inline with "Message" action |
| 5.7 | File / image upload in chat | 🟡 | ✅ | Paperclip icon → file picker → `POST /api/upload/message` (server-side S3, no CORS issues); images render inline, PDFs show as file card |
| 5.8 | Replace broken `get_conversations` RPC with direct queries | 🔴 | ✅ | All conversations now load via direct Supabase table queries — old conversations visible again |

---

## Phase 6 — Notifications & Emails

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 6.1 | Transactional email service (Nodemailer + SMTP) | 🟡 | ✅ | `src/app/lib/mailer.ts` — Mailtrap sandbox (dev), AWS SES (prod) |
| 6.2 | Password reset email | 🔴 | ⏳ | Route exists; email template not wired |
| 6.3 | Listing expiry reminder emails (30 days, 7 days before) | 🟡 | ⏳ | |
| 6.4 | Tutoring subscription expiry reminders | 🟡 | ⏳ | |
| 6.5 | Welcome email on registration | 🟢 | 🚧 | Triggered from `verify-email/confirm` — sent on first verification |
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
| 7.7 | Platform analytics dashboard (signups, listings, revenue) | 🟢 | 🚧 | `GET /api/admin/stats` exists; **BUG**: queries `is_active=true` instead of `status='active'` — needs fix |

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
| 9.1 | ~~Nginx reverse proxy~~ | — | ❌ | Not needed — hosting moved to Vercel |
| 9.2 | SSL certificate | 🔴 | ✅ | Automatic via Vercel (Let's Encrypt managed) |
| 9.3 | Environment variable management | 🔴 | ✅ | Dev: `.env.local`; Production: Vercel → Settings → Environment Variables |
| 9.4 | CI/CD pipeline (GitHub Actions — build + deploy) | 🟡 | ✅ | `.github/workflows/ci.yml` + `deploy.yml` |
| 9.5 | Connection pooling for PostgreSQL | 🟡 | ✅ | Neon serverless driver handles pooling automatically |
| 9.6 | Local dev environment via Docker Compose | 🔴 | ✅ | `docker-compose.yml` — Redis 7 + Meilisearch v1.7 |
| 9.7 | Managed services in production | 🟡 | 🚧 | Neon (PostgreSQL) + Upstash (Redis) + Meilisearch Cloud — see `HOSTING.md` |
| 9.8 | Logging and error monitoring (Sentry) | 🟢 | ⏳ | |
| 9.9 | Automated database backups | 🟡 | ⏳ | Neon has daily backups on free tier |

---

## Phase 10 — Mobile App

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 10.1 | Scaffold React Native project | 🟢 | ⏳ | |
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

## Phase 12 — S3 Media Migration 🚧

Migrate all existing images, videos, and documents from Supabase Storage to Amazon S3.

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 12.1 | Migration script — `scripts/migrate-to-s3.ts` | 🔴 | ✅ | Discovers all Supabase Storage URLs across 5 tables, downloads, reuploads to S3, updates DB in place; supports `DRY_RUN=true` |
| 12.2 | Dry-run to audit all Supabase URLs before migration | 🔴 | ⏳ | Run: `npm run migrate:s3:dry` — logs every URL without making changes |
| 12.3 | Live migration run | 🔴 | ⏳ | Run: `npm run migrate:s3` — requires AWS + Supabase credentials in `.env.local` |
| 12.4 | Verify all images load from S3 after migration | 🔴 | ⏳ | Spot-check listings, profiles, payments, messages |
| 12.5 | Remove Supabase Storage bucket / revoke access | 🟢 | ⏳ | Once confirmed all URLs point to S3 |
| 12.6 | Update all new upload flows to S3-only (no Supabase Storage) | 🟡 | ✅ | `POST /api/upload/presign` + `POST /api/upload/message` both write to S3 exclusively |

**How to run the migration:**
```bash
# 1. Dry run first — see what would be migrated (no writes)
npm run migrate:s3:dry

# 2. Live run — downloads from Supabase Storage, uploads to S3, updates DB
npm run migrate:s3
```

**Covered tables:**
| Table | Column |
|-------|--------|
| `listing_images` | `url` |
| `profiles` | `avatar_url` |
| `payments` | `slip_url` |
| `messages` | `attachment_url` |
| `listings` | `video_url` (if exists) |

---

## Phase 13 — Community Stories (Blogs) ✅

User-submitted blog posts with media, categories, and up/downvoting. Replaces the static blogs page.

| # | Task | Priority | Status | Notes |
|---|------|----------|--------|-------|
| 13.1 | `stories` table — schema + indexes | 🔴 | ✅ | `migrations/006_stories.sql` — `id`, `user_id`, `title`, `description`, `category`, `media_urls` (JSONB), `status` |
| 13.2 | `story_votes` table + `vote_story()` DB function | 🔴 | ✅ | `migrations/007_story_votes.sql` — atomic toggle/switch/insert; prevents double-voting via PK |
| 13.3 | `GET /api/stories` — list stories (category filter + pagination) | 🔴 | ✅ | Returns published stories ordered by newest; `?category=Travel&limit=20&offset=0` |
| 13.4 | `POST /api/stories` — create story | 🔴 | ✅ | Requires auth; accepts title, description, category, media_urls |
| 13.5 | `DELETE /api/stories/[id]` — delete own story (admin can delete any) | 🟡 | ✅ | Owner or admin check enforced server-side |
| 13.6 | `POST /api/stories/[id]/vote` — upvote / downvote (toggle-off supported) | 🟡 | ✅ | Calls `vote_story()` DB function; returns updated counts + user's current vote |
| 13.7 | `GET /api/stories/my-votes` — fetch authenticated user's vote history | 🟢 | ✅ | Used to pre-populate vote state on page load |
| 13.8 | `POST /api/upload/story-media` — upload story images / videos | 🔴 | ✅ | Supports JPEG/PNG/WebP + MP4/MOV/WebM; 5 MB limit |
| 13.9 | `AddStoryModal.tsx` — rich text editor with media upload | 🔴 | ✅ | Drag-and-drop or file picker; up to 5 media items; bold/italic formatting; live preview |
| 13.10 | `Blogs.tsx` — story feed with category tabs, card grid, voting, lightbox | 🔴 | ✅ | Infinite-scroll-style load-more; media lightbox with prev/next; category gradient headers |
| 13.11 | Admin story moderation (hide / delete any story) | 🟡 | ⏳ | API supports it (`DELETE /api/stories/[id]` with admin role); no dedicated admin UI panel yet |
| 13.12 | Story search | 🟢 | ⏳ | Filter by keyword within the feed |

---

## Known Bugs 🐛

| # | File | Bug | Fix |
|---|------|-----|-----|
| B1 | `app/api/admin/stats/route.ts` | Queries `listings.eq('is_active', true)` — column doesn't exist | Change to `.eq('status', 'active')` |
| B2 | `app/api/auth/verify-email/route.ts` | Was using Supabase Auth `resend()` — not compatible with custom JWT auth | ✅ Fixed: now uses OTP + `email_verification_tokens` table |
| B3 | `app/api/conversations/route.ts` | Was calling `get_conversations` RPC which doesn't exist in Supabase | ✅ Fixed: replaced with direct table queries |
| B4 | `app/api/conversations/[id]/messages/route.ts` | Was calling `send_message` RPC which doesn't exist | ✅ Fixed: replaced with direct `INSERT INTO messages` |
| B5 | `app/api/upload/story-media/route.ts` | Still imports from `@/lib/supabase` — not consistent with S3-only upload strategy | Migrate story media upload to S3 (`app/api/upload/presign`) or local storage |
| B6 | `app/api/stories/route.ts` + `[id]/route.ts` + `[id]/vote/route.ts` | Story API routes use `@/lib/supabase` client for DB queries instead of the shared PostgreSQL pool | Migrate to direct PostgreSQL (`src/app/lib/db.ts`) to match the rest of the API layer |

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
- Local dev Docker Compose stack (Redis + Meilisearch) — `docker compose up -d`
- Google Maps replaced with free link-to-maps approach — `MapEmbed.tsx` opens Google Maps in a new tab
- `.env.production` created with all production placeholders documented
- Messaging: search users by name/email inline — no User ID or dialog needed
- Messaging: file/image upload in chat working — server-side S3 via label+input (no CORS issues)
- Profile: real OTP-based email verification — "Verify Email" button, 6-digit code, instant badge update
- S3 migration script — `npm run migrate:s3` (with dry-run mode)
- Auth refresh token rotation — `POST /api/auth/refresh` issues new access + refresh token pair; used token deleted on use
- Listing image upload — `POST /api/upload/listing-image` saves to `public/uploads/` (local dev) with auth guard
- Community Stories — full CRUD + voting (Phase 13 complete except admin moderation UI and story search)
- `Blogs.tsx` transformed from static content to live story feed with category filters, voting, rich media lightbox, and `AddStoryModal`

---

## Suggested Order of Work

```
Phase 1 (DB + Auth)  →  Phase 2 (Listings)  →  Phase 3 (Payments)
        ↓
Phase 4 (Reviews)  →  Phase 5 (Chat)  →  Phase 6 (Emails)
        ↓
Phase 7 (Admin)  →  Phase 8 (Testing)  →  Phase 9 (Deploy)
        ↓
Phase 12 (S3 Migration)  →  Phase 13 (Stories)  →  Phase 10 (Mobile)  →  Phase 11 (i18n)
```

**Immediate priorities:**
1. Fix admin stats bug (B1 above — 2-line change)
2. Migrate story API routes from Supabase client to PostgreSQL pool (B5, B6 above)
3. Run `npm run migrate:s3:dry` to audit Supabase Storage URLs, then `npm run migrate:s3`
4. Wire `/profile/payments` page to `GET /api/payments` API (3.3)
5. Wire admin dashboard frontend to real API endpoints (7.1)
6. Fix password reset email (6.2)
7. Add admin moderation panel for stories (13.11)

---

*Last updated: 2026-06-05 — Community Stories system added (Phase 13): stories CRUD, up/downvoting with toggle, story media upload, AddStoryModal with rich text editor, Blogs page rebuilt as live feed; auth refresh token rotation (`POST /api/auth/refresh`); listing image upload endpoint added; two new bugs flagged (story routes still using Supabase client)*
