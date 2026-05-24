import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/search?q=&category=&district=&limit=
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q        = searchParams.get('q') ?? '';
  const category = searchParams.get('category');
  const district = searchParams.get('district');
  const limit    = Math.min(50, parseInt(searchParams.get('limit') ?? '20', 10));

  if (!q.trim()) {
    return NextResponse.json({ data: [], meta: { total: 0 } });
  }

  try {
    // Try Meilisearch first, fall back to PostgreSQL FTS
    try {
      const { searchListings } = await import('@/lib/search');
      const results = await searchListings(q, { category: category ?? undefined, district: district ?? undefined, limit });
      return NextResponse.json({ data: results, source: 'meilisearch' });
    } catch {
      // Fall back to PostgreSQL full-text search
    }

    const params: (string | number)[] = [q];
    let idx = 2;
    const conditions = [
      `to_tsvector('english', l.title || ' ' || COALESCE(l.description,'')) @@ plainto_tsquery('english', $1)`,
      `l.status = 'active'`,
    ];

    if (category) { conditions.push(`l.category = $${idx++}`); params.push(category); }
    if (district) { conditions.push(`l.district = $${idx++}`); params.push(district); }

    params.push(limit);
    const { rows } = await db.query(
      `SELECT
         l.id, l.category, l.title, l.description, l.price, l.price_unit, l.district, l.status,
         ts_rank(to_tsvector('english', l.title || ' ' || COALESCE(l.description,'')),
                 plainto_tsquery('english', $1)) AS rank,
         COALESCE(
           (SELECT url FROM listing_images li WHERE li.listing_id=l.id ORDER BY li.sort_order LIMIT 1),
           NULL
         ) AS image
       FROM listings l
       WHERE ${conditions.join(' AND ')}
       ORDER BY rank DESC, l.created_at DESC
       LIMIT $${idx}`,
      params,
    );

    return NextResponse.json({ data: rows, source: 'postgres' });
  } catch (err) {
    console.error('[GET /api/search]', err);
    return NextResponse.json({ error: { message: 'Search failed' } }, { status: 500 });
  }
}
