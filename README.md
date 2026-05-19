## Tech Stack

### Infrastructure
| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Hosting** | Cloud VPS | Self-managed server |
| **Web Server** | Nginx | Reverse proxy, SSL termination, static file serving |

### Core Applications
| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Web (Frontend + Backend)** | Next.js 15 | React UI + API Routes (SSR, App Router) |
| **Mobile App** | React Native | iOS & Android client |
| **Language** | TypeScript | Type safety across all apps |

### Styling & UI
| Technology | Purpose |
|-----------|---------|
| **Tailwind CSS v4** | Utility-first CSS |
| **shadcn/ui** | Accessible component primitives (Radix UI) |
| **lucide-react** | Icon set |

> **Note:** Tailwind v4 is still catching up with the ecosystem. Some shadcn/ui components may need manual fixes. Consider v3 if you hit compatibility issues.

### Forms, Dates & Media
| Technology | Purpose |
|-----------|---------|
| **react-hook-form** | Form state and validation |
| **date-fns + react-day-picker** | Date utilities and calendar UI |
| **embla-carousel-react** | Touch-friendly image carousels |

### Data & Search
| Technology | Purpose | Notes |
|-----------|---------|-------|
| **PostgreSQL** | Core database | All structured data — users, listings, bookings, transactions |
| **Redis** | Caching + Pub/Sub | Browse endpoint caching, session store, real-time events |
| **Meilisearch** | Full-text search | Fast listing search with filters (district, category, price) |

### Messaging & File Storage
| Technology | Purpose | Notes |
|-----------|---------|-------|
| **Socket.IO** | Live chat | Real-time bidirectional messaging between users |
| **Amazon S3** | File storage | Listing images, profile photos, documents |

### Notifications
| Technology | Purpose |
|-----------|---------|
| **sonner** | In-app toast notifications |

### Quality & Testing
| Technology | Purpose |
|-----------|---------|
| **Playwright** | End-to-end testing for critical user flows |

---

## Development

See [docs/SETUP.md](./docs/SETUP.md) for environment setup instructions.

### Quick start (mock mode — no backend required)

```bash
pnpm install
pnpm dev
```

`NEXT_PUBLIC_DEV_MOCK=true` is set in `.env.local` by default. This bypasses real API calls and uses local mock data so you can develop the UI without running PostgreSQL, Redis, etc.

---

## Documentation

| Document | Purpose |
|---------|---------|
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | System design and component interactions |
| [docs/DATABASE.md](./docs/DATABASE.md) | PostgreSQL schema reference |
| [docs/API.md](./docs/API.md) | REST API endpoint reference |
| [docs/SETUP.md](./docs/SETUP.md) | Development environment setup |

---

## Third-Party Notices

See [ATTRIBUTIONS.md](./ATTRIBUTIONS.md) for third-party attributions.
