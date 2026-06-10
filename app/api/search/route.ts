import { NextRequest, NextResponse } from 'next/server';
import { searchListings, autocompleteListings } from '@/lib/search';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q          = searchParams.get('q') ?? '';
  const category   = searchParams.get('category');
  const district   = searchParams.get('district');
  const limit      = Math.min(50, parseInt(searchParams.get('limit') ?? '20', 10));
  const autocomplete = searchParams.get('autocomplete') === 'true';

  if (!q.trim()) return NextResponse.json({ data: [] });

  try {
    if (autocomplete) {
      const data = await autocompleteListings(q, { category: category ?? undefined, limit: Math.min(10, limit) });
      return NextResponse.json({ data });
    }

    const data = await searchListings(q, {
      category: category ?? undefined,
      district: district ?? undefined,
      limit,
    });
    return NextResponse.json({ data });
  } catch (err) {
    console.error('[GET /api/search]', err);
    return NextResponse.json({ error: { message: 'Search failed' } }, { status: 500 });
  }
}
