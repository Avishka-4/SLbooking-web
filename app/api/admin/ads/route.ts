import { NextRequest, NextResponse } from 'next/server';
import { supabase as db } from '@/app/lib/supabase';
import { getAdminAuth, unauthorized } from '@/app/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await getAdminAuth(req);
    if (!auth) return unauthorized();

    const { data, error } = await db
      .from('sponsored_ads')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ data: data ?? [] });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getAdminAuth(req);
    if (!auth) return unauthorized();

    const body = await req.json() as {
      headline: string; description?: string; image_url?: string;
      cta_text?: string; advertiser_name?: string; category?: string;
      link?: string; status?: string;
    };

    if (!body.headline?.trim()) {
      return NextResponse.json({ error: 'headline is required' }, { status: 400 });
    }

    const { data, error } = await db
      .from('sponsored_ads')
      .insert({
        headline:        body.headline.trim(),
        description:     body.description ?? null,
        image_url:       body.image_url ?? null,
        cta_text:        body.cta_text ?? null,
        advertiser_name: body.advertiser_name ?? null,
        category:        body.category ?? null,
        link:            body.link ?? null,
        status:          body.status ?? 'active',
      })
      .select('id')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ id: data.id });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await getAdminAuth(req);
    if (!auth) return unauthorized();

    const body = await req.json() as { id: string; status: string };
    if (!body.id || !body.status) {
      return NextResponse.json({ error: 'id and status are required' }, { status: 400 });
    }

    const updates: Record<string, unknown> = { status: body.status };

    if (body.status === 'active') {
      const { data: ad } = await db
        .from('sponsored_ads')
        .select('duration_days')
        .eq('id', body.id)
        .maybeSingle();
      const days = (ad as { duration_days?: number } | null)?.duration_days;
      if (days && days > 0) {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + days);
        updates.expires_at = expiresAt.toISOString();
      }
    }

    const { error } = await db
      .from('sponsored_ads')
      .update(updates)
      .eq('id', body.id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await getAdminAuth(req);
    if (!auth) return unauthorized();

    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

    const { error } = await db.from('sponsored_ads').delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
