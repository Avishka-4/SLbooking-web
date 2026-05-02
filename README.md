## 🛠️ Tech Stack

### 🎯 Core Framework
| Technology | Purpose | Notes |
|-----------|---------|-------|
| **Next.js 15** | Framework | App Router, SSR, file-based routing |
| **TypeScript** | Language | Type safety across the entire codebase |

### 🎨 Styling & UI
| Technology | Purpose | Notes |
|-----------|---------|-------|
| **Tailwind CSS v4** | Styling | Utility-first CSS with PostCSS |
| **shadcn/ui** | UI Components | Built on Radix UI — accessible, unstyled primitives |
| **lucide-react** | Icons | Consistent, scalable icon set |

> ⚠️ **Note:** Tailwind v4 is still catching up with the ecosystem. Some shadcn/ui components may require manual fixes. Consider v3 if you face compatibility issues.

### 📝 Forms, Dates & Media
| Technology | Purpose |
|-----------|---------|
| **react-hook-form** | Form state and validation |
| **date-fns + react-day-picker** | Date utilities and calendar UI |
| **embla-carousel-react** | Touch-friendly image carousels |

### 🧠 State Management
| Technology | Purpose | Notes |
|-----------|---------|-------|
| **Zustand** | Client state | Manages Auth, Admin, Likes, Reviews — replaces React Context |
| **TanStack Query** | Server state | Fetching, caching, background sync with Supabase |
| **Zustand persist** | Persistence | Replaces manual localStorage handling |

**Why this replaces React Context + localStorage:**
- Context re-renders entire component trees on every change — Zustand only re-renders components that subscribe to the specific slice that changed
- TanStack Query eliminates manual useEffect data fetching and gives you caching, retries, and stale-while-revalidate for free

### 🔌 Backend & Database
| Technology | Purpose | Notes |
|-----------|---------|-------|
| **Supabase** | Backend-as-a-Service | PostgreSQL, Auth (SSR via @supabase/ssr), Storage |
| **Supabase Realtime** | Live messaging | postgres_changes subscriptions — no extra service needed |
| **Inngest** | Background jobs | Async tasks, scheduled jobs, retries, event-driven workflows |

**Inngest handles:** welcome emails, listing notifications, webhook processing, scheduled cache warming, review moderation — anything that should not block an API response.

### 🔔 Notifications
| Technology | Purpose |
|-----------|---------|
| **sonner** | In-app toast notifications |

### ⚡ Caching
| Technology | Purpose | Notes |
|-----------|---------|-------|
| **Upstash Redis** | Server-side caching | HTTP/REST — caches browse and featured listing endpoints |

> ⚠️ **Upstash is required, not optional.** Without it, every page load hits Postgres directly — this becomes a bottleneck under real traffic.

### ✅ Quality & Testing
| Technology | Purpose |
|-----------|---------|
| **Playwright** | End-to-end testing |

**Playwright covers critical user flows:** sign up, create listing, send message, complete transaction. Run on every PR via CI.

---

## 📜 Third-Party Notices

See [ATTRIBUTIONS.md](./ATTRIBUTIONS.md) for third-party attributions.
