import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, unauthorized } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { listing_id, rating, comment } = await request.json() as {
      listing_id?: string; rating?: number; comment?: string;
    };

    if (!listing_id || !rating) {
      return NextResponse.json(
        { error: { message: 'listing_id and rating are required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: { message: 'Rating must be between 1 and 5', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const { data: existing } = await supabase
      .from('reviews').select('id').eq('listing_id', listing_id).eq('reviewer_id', auth.sub).maybeSingle();
    if (existing) {
      return NextResponse.json(
        { error: { message: 'You have already reviewed this listing', code: 'DUPLICATE_REVIEW' } },
        { status: 409 },
      );
    }

    const { data: listing } = await supabase
      .from('listings').select('user_id').eq('id', listing_id).maybeSingle();
    if (!listing) return NextResponse.json({ error: { message: 'Listing not found' } }, { status: 404 });
    if (listing.user_id === auth.sub) {
      return NextResponse.json(
        { error: { message: 'You cannot review your own listing', code: 'SELF_REVIEW' } },
        { status: 403 },
      );
    }

    const { data: review, error: revErr } = await supabase
      .from('reviews')
      .insert({ listing_id, reviewer_id: auth.sub, rating, comment: comment ?? null })
      .select().single();
    if (revErr) throw revErr;

    const { data: profile } = await supabase
      .from('profiles').select('name, avatar_url').eq('id', auth.sub).maybeSingle();

    return NextResponse.json(
      { ...review, reviewer_name: profile?.name, reviewer_avatar: profile?.avatar_url },
      { status: 201 },
    );
  } catch (err) {
    console.error('[POST /api/reviews]', err);
    return NextResponse.json({ error: { message: 'Failed to create review' } }, { status: 500 });
  }
}
