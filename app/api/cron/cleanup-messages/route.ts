import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Call this endpoint on a daily schedule:
//   GET /api/cron/cleanup-messages
//   Header: x-cron-secret: <CRON_SECRET env var>
//
// Deletes messages older than 60 days.
// Conversations are NEVER deleted — they remain in the message list indefinitely.

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const provided =
      request.headers.get('x-cron-secret') ??
      request.nextUrl.searchParams.get('secret');
    if (provided !== secret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    const { data, error } = await supabase.rpc('cleanup_old_messages', {
      p_retention_days: 60,
    });
    if (error) throw error;

    const deleted = Number(data ?? 0);
    return NextResponse.json({
      deleted,
      message: `${deleted} message(s) older than 60 days removed. Conversations preserved.`,
    });
  } catch (err) {
    console.error('[GET /api/cron/cleanup-messages]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
