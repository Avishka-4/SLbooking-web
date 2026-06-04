import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, unauthorized } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { data, error } = await supabase.rpc('get_liked_listings', { p_user_id: auth.sub });
    if (error) throw error;
    return NextResponse.json({ data: data ?? [] });
  } catch (err) {
    console.error('[GET /api/likes]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch likes' } }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { listing_id } = await request.json() as { listing_id?: string };
    if (!listing_id) {
      return NextResponse.json(
        { error: { message: 'listing_id is required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const { data: existing } = await supabase
      .from('liked_listings')
      .select('listing_id')
      .eq('user_id', auth.sub)
      .eq('listing_id', listing_id)
      .maybeSingle();

    if (existing) {
      await supabase.from('liked_listings').delete().eq('user_id', auth.sub).eq('listing_id', listing_id);
      return NextResponse.json({ liked: false });
    } else {
      await supabase.from('liked_listings').insert({ user_id: auth.sub, listing_id });
      return NextResponse.json({ liked: true });
    }
  } catch (err) {
    console.error('[POST /api/likes]', err);
    return NextResponse.json({ error: { message: 'Failed to toggle like' } }, { status: 500 });
  }
}
