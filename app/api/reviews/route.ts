import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuth, unauthorized } from '@/lib/auth';

// POST /api/reviews
export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { listing_id, rating, comment } = await request.json() as {
      listing_id?: string;
      rating?: number;
      comment?: string;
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

    // Prevent duplicate reviews
    const { rows: existing } = await db.query(
      'SELECT id FROM reviews WHERE listing_id = $1 AND reviewer_id = $2',
      [listing_id, auth.sub],
    );
    if (existing.length) {
      return NextResponse.json(
        { error: { message: 'You have already reviewed this listing', code: 'DUPLICATE_REVIEW' } },
        { status: 409 },
      );
    }

    // Prevent self-review
    const { rows: [listing] } = await db.query(
      'SELECT user_id FROM listings WHERE id = $1',
      [listing_id],
    );
    if (!listing) {
      return NextResponse.json({ error: { message: 'Listing not found' } }, { status: 404 });
    }
    if (listing.user_id === auth.sub) {
      return NextResponse.json(
        { error: { message: 'You cannot review your own listing', code: 'SELF_REVIEW' } },
        { status: 403 },
      );
    }

    const { rows: [review] } = await db.query(
      `INSERT INTO reviews (listing_id, reviewer_id, rating, comment)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [listing_id, auth.sub, rating, comment ?? null],
    );

    // Fetch reviewer name
    const { rows: [profile] } = await db.query(
      'SELECT name, avatar_url FROM profiles WHERE id = $1',
      [auth.sub],
    );

    return NextResponse.json({ ...review, reviewer_name: profile?.name, reviewer_avatar: profile?.avatar_url }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/reviews]', err);
    return NextResponse.json({ error: { message: 'Failed to create review' } }, { status: 500 });
  }
}
