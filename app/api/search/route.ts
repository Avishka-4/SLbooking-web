import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q        = searchParams.get('q') ?? '';
  const category = searchParams.get('category');
  const district = searchParams.get('district');
  const limit    = Math.min(50, parseInt(searchParams.get('limit') ?? '20', 10));

  if (!q.trim()) return NextResponse.json({ data: [], meta: { total: 0 } });

  try {
    try {
      const { searchListings } = await import('@/lib/search');
      const results = await searchListings(q, { category: category ?? undefined, district: district ?? undefined, limit });
      return NextResponse.json({ data: results, source: 'meilisearch' });
    } catch {
      // Fall back to PostgreSQL FTS
    }

    const { data, error } = await supabase.rpc('search_listings_fts', {
      p_query:    q,
      p_category: category ?? null,
      p_district: district ?? null,
      p_limit:    limit,
    });
    if (error) throw error;

    return NextResponse.json({ data: data ?? [], source: 'postgres' });
  } catch (err) {
    console.error('[GET /api/search]', err);
    return NextResponse.json({ error: { message: 'Search failed' } }, { status: 500 });
  }
}
