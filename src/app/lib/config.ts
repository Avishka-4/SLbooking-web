/**
 * Central config — every public-facing constant lives here.
 * To update for a new hosting environment, only change .env.local
 * (or the server's environment variables) and rebuild.
 *
 * NEXT_PUBLIC_* values are baked in at build time (client + server).
 * Non-prefixed values are server-only (API routes, mailer, etc.).
 */

// ─── App ─────────────────────────────────────────────────────────────────────
export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

export const APP_NAME = 'SLbooking';
export const APP_TAGLINE = 'Connect · Rent · Buy · Sell';
export const APP_DESCRIPTION =
  'A local marketplace for services, hospitality, venues, and land across Sri Lanka.';

// ─── Contact ─────────────────────────────────────────────────────────────────
export const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? 'slbooking.lk@gmail.com';

export const SUPPORT_PHONE =
  process.env.NEXT_PUBLIC_SUPPORT_PHONE ?? '077 8273 163';

export const SUPPORT_ADDRESS =
  process.env.NEXT_PUBLIC_SUPPORT_ADDRESS ??
  'No. 230/B, Bishop Watha Madha Para, Bandirippuwa, Lunuwila';

export const SUPPORT_HOURS = 'Monday – Friday, 9 AM – 6 PM';

// ─── Social media ─────────────────────────────────────────────────────────────
export const SOCIAL_FACEBOOK =
  process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK ?? '#';

export const SOCIAL_INSTAGRAM =
  process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM ?? '#';

export const SOCIAL_LINKEDIN =
  process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN ?? '#';
