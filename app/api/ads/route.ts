import { NextRequest, NextResponse } from 'next/server';
import { supabase as db } from '@/app/lib/supabase';
import { getAuth, unauthorized } from '@/app/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const now = new Date().toISOString();
    const { data, error } = await db
      .from('sponsored_ads')
      .select('id, headline, description, image_url, cta_text, advertiser_name, category, link')
      .eq('status', 'active')
      .or(`expires_at.is.null,expires_at.gt.${now}`)
      .order('created_at', { ascending: false });

    if (error) return NextResponse.json({ data: [] });
    return NextResponse.json({ data: data ?? [] });
  } catch {
    return NextResponse.json({ data: [] });
  }
}

/** User creates a pending sponsored-ad record after uploading their creative. */
export async function POST(req: NextRequest) {
  try {
    const auth = await getAuth(req);
    if (!auth) return unauthorized();

    const body = await req.json() as {
      headline: string; description?: string; image_url?: string;
      cta_text?: string; advertiser_name?: string; category?: string; link?: string;
    };

    if (!body.headline?.trim()) {
      return NextResponse.json({ error: 'headline is required' }, { status: 400 });
    }

    const base = {
      headline:        body.headline.trim(),
      description:     body.description     ?? null,
      image_url:       body.image_url       ?? null,
      cta_text:        body.cta_text        ?? null,
      advertiser_name: body.advertiser_name ?? null,
      category:        body.category        ?? null,
      link:            body.link            ?? null,
      status:          'pending' as const,
    };

    // Try inserting with user_id; if FK violation (OAuth users may not be in users table),
    // retry without user_id — column is nullable so the record still saves fine.
    let r = await db.from('sponsored_ads').insert({ ...base, user_id: auth.sub }).select('id').single();

    if (r.error && (r.error.message.includes('foreign key') || r.error.message.includes('violates'))) {
      r = await db.from('sponsored_ads').insert(base).select('id').single();
    }

    if (r.error || !r.data) {
      const msg = r.error?.message ?? 'Insert failed';
      console.error('[POST /api/ads]', msg);
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    return NextResponse.json({ id: r.data.id });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[POST /api/ads] crash:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

/** User attaches their payment receipt to an existing pending sponsored-ad. */
export async function PATCH(req: NextRequest) {
  try {
    const auth = await getAuth(req);
    if (!auth) return unauthorized();

    const { id, slip_url, payment_ref, amount_lkr, duration_days } = await req.json() as {
      id: string; slip_url: string; payment_ref?: string; amount_lkr?: number; duration_days?: number;
    };

    if (!id || !slip_url) {
      return NextResponse.json({ error: 'id and slip_url are required' }, { status: 400 });
    }

    // Match on id only (user_id may be null for OAuth users)
    const { error } = await db
      .from('sponsored_ads')
      .update({
        slip_url,
        payment_ref:   payment_ref   ?? null,
        amount_lkr:    amount_lkr    ?? null,
        duration_days: duration_days ?? null,
      })
      .eq('id', id)
      .eq('status', 'pending'); // only update pending ads — prevents tampering with approved ads

    if (error) {
      console.error('[PATCH /api/ads]', error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[PATCH /api/ads] crash:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
