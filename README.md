
# SLbooking

## Tech Stack
- React 18 + TypeScript, Vite 6, React Router v7 (`createBrowserRouter`)
- Tailwind CSS v4 (via `@tailwindcss/vite`) + PostCSS
- UI: shadcn/ui (Radix UI primitives), icons via `lucide-react` (MUI deps also present)
- Forms/UX: `react-hook-form`, `date-fns` + `react-day-picker`, `embla-carousel-react` (and `react-slick` present)
- Local state: Context providers + `localStorage` (likes/reviews demo persistence)
- Optional backend: Supabase (`@supabase/supabase-js`) for Auth + Postgres

## Run Locally
- Install: `npm i`
- Dev server: `npm run dev` (Vite prints the URL, usually `http://localhost:5173/`)

## Backend (Supabase) — optional
By default this repo is a static frontend. To enable real Auth + persistence:
1. Create a Supabase project.
2. Copy [.env.example](./.env.example) → `.env` and set:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. In Supabase SQL Editor, run: [supabase/setup.sql](./supabase/setup.sql)
4. Restart dev server.
Supabase provides: Postgres, Auth, Storage (optional), RLS, Edge Functions (optional).


## Hosting
Frontend is a static build; a common production setup is **AWS frontend + Supabase backend**.
- AWS Amplify (simplest)
  - Build: `npm run build`  | Output: `dist/`
  - Set env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- S3 + CloudFront (CDN)
  - `npm run build` → upload `dist/` to S3 → serve via CloudFront (domain + HTTPS via ACM)
The hosted React app makes HTTPS calls to your Supabase project URL (e.g. `https://xyzcompany.supabase.co`).

## API Setup (recommended)
There are two good paths; start with (1), add (2) when you need custom logic/caching.

1) Direct Supabase APIs (recommended first)
- Create tables (e.g. `listings`, `categories`, `messages`)
- Enable RLS + policies (public read for browsing; restricted writes for owners)
- Frontend reads/writes via `@supabase/supabase-js`

2) Supabase Edge Functions (when you need custom endpoints)
- Aggregated endpoints (home “featured listings”, complex joins)
- Public browse endpoints with cache headers (CDN caching)
- Rate limiting / validation around expensive search
- Integrations (payments webhooks, email, etc.)
Pattern: public browse → Edge Function; user-specific actions → Supabase client + RLS.


## Redis caching (optional, faster public browse)
Use Redis to cache **read-heavy public endpoints** (market browse, featured listings) for short TTLs.
- Do not connect to Redis from the frontend (would expose credentials). Use Redis inside **Edge Functions** (or another backend).
- Recommended provider for edge/serverless: **Upstash Redis** (REST/HTTP).

Cache-aside flow (Edge Function):
1. Build a cache key from request params
2. Redis GET → if hit, return cached JSON
3. If miss, query Supabase/Postgres → Redis SET with TTL (example 30–120s)
4. Set HTTP caching when possible: `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`

Secrets (store as Supabase Function secrets, not in `.env`):
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

## Option A — Migrate to Next.js (Recommended)
Keep Supabase + Tailwind + shadcn/ui, replace Vite+React Router with Next.js App Router.
SSR for dynamic pages, SSG for static ones
File-based routing with layouts
API routes replace the need for separate backend logic
Deploy to Vercel (trivial) or AWS via SST/Amplify (more work but doable)
Supabase SSR helpers exist specifically for this: @supabase/ssr
Migration effort: Medium — your components are reusable, routing needs rewriting

Option B — Hybrid: Add SSR Layer (Vite + React Router v7 SSR mode)
React Router v7 actually supports SSR — it's essentially Remix now. You can enable this without migrating to Next.js.
Switch from createBrowserRouter to framework mode with a server entry
Deploy to AWS Lambda or a Node server behind CloudFront
Keep everything else the same
Migration effort: Lower — mostly config + server setup

## Roadmap (now → deployment)
1. Freeze the UI (compare routes to Figma; fix spacing/typography/responsive)
2. Supabase setup (tables + RLS; run [supabase/setup.sql](./supabase/setup.sql))
3. Env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
4. Implement features (recommended order): Auth/Profile → Listings (paginated + filters) → Create listing flows → Likes → Reviews → Messages (optional realtime)
5. Performance: indexes for filters, pagination everywhere, Edge Functions + cache headers; add Redis caching if traffic grows
6. Deploy: AWS (Amplify or S3+CloudFront) + Supabase backend


## Update for better user experience and SEO
Migrate to Next.js (Recommended)
Keep Supabase + Tailwind + shadcn/ui, replace Vite+React Router with Next.js App Router.
* SSR for dynamic pages, SSG for static ones
* File-based routing with layouts
* API routes replace the need for separate backend logic
* Deploy to Vercel (trivial) or AWS via SST/Amplify (more work but doable)
* Supabase SSR helpers exist specifically for this: @supabase/ssr
* Migration effort: Medium — your components are reusable, routing needs

## Third‑Party Notices
See [ATTRIBUTIONS.md](./ATTRIBUTIONS.md) for required third-party attributions (shadcn/ui and Unsplash).
  