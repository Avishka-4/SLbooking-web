import { NextRequest, NextResponse } from 'next/server';
import { supabase as db } from '@/app/lib/supabase';
import { getAuth, unauthorized } from '@/app/lib/auth';

export async function GET() {
  if (!db) return NextResponse.json({ data: [] });

  const now = new Date().toISOString();
  const { data, error } = await db
    .from('sponsored_ads')
    .select('id, headline, description, image_url, cta_text, advertiser_name, category, link')
    .eq('status', 'active')
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ data: [] });
  return NextResponse.json({ data: data ?? [] });
}

/** User creates a pending sponsored-ad record after uploading their creative. */
export async function POST(req: NextRequest) {
  const auth = await getAuth(req);
  if (!auth) return unauthorized();
  if (!db) return NextResponse.json({ error: 'DB not configured' }, { status: 500 });

  const body = await req.json() as {
    headline: string;
    description?: string;
    image_url?: string;
    cta_text?: string;
    advertiser_name?: string;
    category?: string;
    link?: string;
  };

  if (!body.headline?.trim()) {
    return NextResponse.json({ error: 'headline is required' }, { status: 400 });
  }

  const { data, error } = await db
    .from('sponsored_ads')
    .insert({
      user_id:         auth.sub,
      headline:        body.headline.trim(),
      description:     body.description ?? null,
      image_url:       body.image_url ?? null,
      cta_text:        body.cta_text ?? null,
      advertiser_name: body.advertiser_name ?? null,
      category:        body.category ?? null,
      link:            body.link ?? null,
      status:          'pending',
    })
    .select('id')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ id: data.id });
}

/** User attaches their payment receipt to an existing pending sponsored-ad. */
export async function PATCH(req: NextRequest) {
  const auth = await getAuth(req);
  if (!auth) return unauthorized();
  if (!db) return NextResponse.json({ error: 'DB not configured' }, { status: 500 });

  const { id, slip_url, payment_ref, amount_lkr } = await req.json() as {
    id: string;
    slip_url: string;
    payment_ref?: string;
    amount_lkr?: number;
  };

  if (!id || !slip_url) {
    return NextResponse.json({ error: 'id and slip_url are required' }, { status: 400 });
  }

  const { error } = await db
    .from('sponsored_ads')
    .update({ slip_url, payment_ref: payment_ref ?? null, amount_lkr: amount_lkr ?? null })
    .eq('id', id)
    .eq('user_id', auth.sub); // users can only update their own ads

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
