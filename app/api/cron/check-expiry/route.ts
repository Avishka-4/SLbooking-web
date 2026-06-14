import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { redis } from '@/app/lib/redis';
import { sendListingExpiryReminderEmail } from '@/app/lib/mailer';

// Call this endpoint via a cron job (e.g. every hour):
//   GET /api/cron/check-expiry
//   Header: x-cron-secret: <CRON_SECRET env var>
//
// Or use any external scheduler (cron-job.org, GitHub Actions, etc.)

const WINDOWS = [
  { hoursLeft: 72 as const, key: '72h' },
  { hoursLeft: 48 as const, key: '48h' },
  { hoursLeft: 24 as const, key: '24h' },
];

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const provided = request.headers.get('x-cron-secret') ?? request.nextUrl.searchParams.get('secret');
    if (provided !== secret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const now = new Date();
  const in73Hours = new Date(now.getTime() + 73 * 60 * 60 * 1000).toISOString();

  try {
    // ── 1. Archive listings whose expiry date has passed ────────────────────
    const { error: archiveErr } = await supabase
      .from('listings')
      .update({ status: 'expired', updated_at: now.toISOString() })
      .eq('status', 'active')
      .not('expires_at', 'is', null)
      .lte('expires_at', now.toISOString());

    if (archiveErr) console.error('[cron/check-expiry] archive listings:', archiveErr);

    // ── 2. Delete sponsored ads whose expiry date has passed ────────────────
    const { error: adDeleteErr } = await supabase
      .from('sponsored_ads')
      .delete()
      .eq('status', 'active')
      .not('expires_at', 'is', null)
      .lte('expires_at', now.toISOString());

    if (adDeleteErr) console.error('[cron/check-expiry] delete expired ads:', adDeleteErr);

    // ── 3. Send reminder emails for listings expiring within 73 h ───────────
    const { data: listings, error } = await supabase
      .from('listings_with_stats')
      .select('id, title, expires_at, host_email, host_name')
      .eq('status', 'active')
      .not('expires_at', 'is', null)
      .gt('expires_at', now.toISOString())
      .lte('expires_at', in73Hours);

    if (error) throw error;
    const rows = listings ?? [];

    let sent = 0;
    const errors: string[] = [];

    for (const listing of rows) {
      if (!listing.host_email || !listing.host_name || !listing.expires_at) continue;

      const expiresAt = new Date(listing.expires_at);
      const msLeft = expiresAt.getTime() - now.getTime();
      const hoursLeft = msLeft / (1000 * 60 * 60);

      for (const window of WINDOWS) {
        if (hoursLeft > window.hoursLeft) continue;

        const redisKey = `expiry_notified:${listing.id}:${window.key}`;
        let alreadySent = false;
        try {
          alreadySent = (await redis.get(redisKey)) === '1';
        } catch {
          // Redis unavailable — proceed anyway to avoid missing emails
        }

        if (alreadySent) continue;

        try {
          await sendListingExpiryReminderEmail(listing.host_email, listing.host_name, {
            listingTitle: listing.title,
            expiresAt,
            hoursLeft: window.hoursLeft,
          });
          sent++;

          // Mark as sent in Redis with 26h TTL (covers gap to next window)
          try {
            await redis.set(redisKey, '1', 'EX', 26 * 60 * 60);
          } catch {}
        } catch (mailErr) {
          errors.push(`${listing.id}/${window.key}: ${String(mailErr)}`);
        }

        // Only send the most urgent applicable window per run
        break;
      }
    }

    return NextResponse.json({
      sent,
      checked: rows.length,
      errors: errors.length ? errors : undefined,
    });
  } catch (err) {
    console.error('[GET /api/cron/check-expiry]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
