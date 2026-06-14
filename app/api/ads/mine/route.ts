import { NextRequest, NextResponse } from 'next/server';
import { supabase as db } from '@/app/lib/supabase';
import { getAuth, unauthorized } from '@/app/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await getAuth(req);
    if (!auth) return unauthorized();

    const { data, error } = await db
      .from('sponsored_ads')
      .select('id, headline, description, image_url, cta_text, advertiser_name, category, link, status, slip_url, payment_ref, amount_lkr, expires_at, created_at')
      .eq('user_id', auth.sub)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[GET /api/ads/mine]', error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data: data ?? [] });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[GET /api/ads/mine] crash:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
