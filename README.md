
# SLbooking

## Tech Stack
- **Framework**: Next.js 15 with App Router for file-based routing and server-side rendering
- **Language**: TypeScript for type safety and improved developer experience
- **Styling**: Tailwind CSS v4 with PostCSS for utility-first CSS and efficient styling
- **UI Components**: shadcn/ui built on Radix UI primitives for accessible, customizable components
- **Icons**: lucide-react for consistent, scalable iconography
- **Forms & Date Handling**: react-hook-form for efficient form management, date-fns and react-day-picker for date selection
- **Image Carousel**: embla-carousel-react for responsive, touch-friendly carousels
- **State Management**: React Context API for global state (Auth, Admin, Likes, Reviews), localStorage for client-side persistence
- **Backend**: Supabase providing PostgreSQL database, authentication with SSR support via @supabase/ssr, and realtime capabilities
- **Notifications**: sonner for toast notifications

## Run Locally
- Install: `npm i`
- Dev server: `npm run dev` (Next.js prints the URL, usually `http://localhost:3000/`)

## Backend (Supabase) — optional
By default this repo is a static frontend. To enable real Auth + persistence:
1. Create a Supabase project.
2. Copy [.env.local.example](./.env.local.example) → `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. In Supabase SQL Editor, run: [supabase/setup.sql](./supabase/setup.sql)
4. Restart dev server.
Supabase provides: Postgres, Auth (with SSR support via `@supabase/ssr`), Storage (optional), RLS, Edge Functions (optional).


## Hosting
Frontend is built with Next.js; hosting options:
- **Vercel** (recommended, native Next.js support)
  - Build: `npm run build` | Output: `.next/`
  - Set env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - Deploy via GitHub integration or CLI
- **AWS** (Amplify, EC2, or S3 with CloudFront)
  - Build: `npm run build` → `npm start` (for EC2) or upload `.next/` with static exports
  - Set env vars in deployment platform
- **Other**: Docker, DigitalOcean, Heroku, etc. (any Node.js hosting)

The hosted Next.js app makes HTTPS calls to your Supabase project URL (e.g. `https://xyzcompany.supabase.co`).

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
- Do not connect to Redis from the frontend (would expose credentials). Use Redis inside **Edge Functions** or **API Routes** (or another backend).
- Recommended provider for edge/serverless: **Upstash Redis** (REST/HTTP).

Cache-aside flow (Edge Function or API Route):
1. Build a cache key from request params
2. Redis GET → if hit, return cached JSON
3. If miss, query Supabase/Postgres → Redis SET with TTL (example 30–120s)
4. Set HTTP caching when possible: `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`

Secrets (store as Supabase Function secrets or Next.js env vars, not in `.env.local`):
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`


## Roadmap (now → deployment)
1. Freeze the UI (compare routes to Figma; fix spacing/typography/responsive)
2. Supabase setup (tables + RLS; run [supabase/setup.sql](./supabase/setup.sql))
3. Env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
4. Implement features (recommended order): Auth/Profile → Listings (paginated + filters) → Create listing flows → Likes → Reviews → Messages (optional realtime)
5. Performance: indexes for filters, pagination everywhere, Edge Functions + cache headers; add Redis caching if traffic grows
6. Deploy: Vercel (simplest), AWS, or other Node.js host + Supabase backend


## Migration Notes (from Vite + React Router)
- ✅ All components remain in `src/app/components/` and are reusable
- ✅ Contexts stay in `src/app/contexts/` with no changes needed
- ✅ Pages now live in `app/` directory following Next.js App Router structure
- ✅ Routes automatically generated from file structure (no manual routing needed)
- ✅ Supabase client updated to use `process.env.NEXT_PUBLIC_*` for Next.js
- ✅ Added `middleware.ts` for Supabase SSR authentication support
- ✅ Tailwind CSS v4 works natively with Next.js (no plugin needed)
- ✅ shadcn/ui components are fully compatible with Next.js
- ⚠️ Replace any `useNavigate()` with Next.js `useRouter` from `next/navigation`
- ⚠️ Dynamic routes use `[param]` syntax instead of `:param`


## Vercel Deployment (Quick Start)
1. Push code to GitHub
2. Connect repo to Vercel dashboard
3. Add env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy (automatic on push)


## Third‑Party Notices
See [ATTRIBUTIONS.md](./ATTRIBUTIONS.md) for required third-party attributions (shadcn/ui and Unsplash).
  