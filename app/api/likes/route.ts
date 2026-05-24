import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuth, unauthorized } from '@/lib/auth';

// GET /api/likes — returns listing IDs the current user has liked
export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { rows } = await db.query(
      `SELECT ll.listing_id, ll.created_at AS liked_at,
         l.title, l.category, l.district, l.price, l.price_unit, l.status,
         COALESCE(
           (SELECT url FROM listing_images li WHERE li.listing_id = l.id ORDER BY li.sort_order LIMIT 1),
           NULL
         ) AS image,
         COALESCE((SELECT AVG(r.rating)::NUMERIC(3,2) FROM reviews r WHERE r.listing_id = l.id), 0) AS avg_rating,
         (SELECT COUNT(*) FROM reviews r WHERE r.listing_id = l.id) AS review_count
       FROM liked_listings ll
       JOIN listings l ON l.id = ll.listing_id
       WHERE ll.user_id = $1
       ORDER BY ll.created_at DESC`,
      [auth.sub],
    );
    return NextResponse.json({ data: rows });
  } catch (err) {
    console.error('[GET /api/likes]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch likes' } }, { status: 500 });
  }
}

// POST /api/likes — toggle like for a listing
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

    const { rows: [existing] } = await db.query(
      'SELECT 1 FROM liked_listings WHERE user_id=$1 AND listing_id=$2',
      [auth.sub, listing_id],
    );

    if (existing) {
      await db.query('DELETE FROM liked_listings WHERE user_id=$1 AND listing_id=$2', [auth.sub, listing_id]);
      return NextResponse.json({ liked: false });
    } else {
      await db.query('INSERT INTO liked_listings (user_id, listing_id) VALUES ($1,$2)', [auth.sub, listing_id]);
      return NextResponse.json({ liked: true });
    }
  } catch (err) {
    console.error('[POST /api/likes]', err);
    return NextResponse.json({ error: { message: 'Failed to toggle like' } }, { status: 500 });
  }
}
