import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, unauthorized, forbidden } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();
  if (auth.role !== 'admin') return forbidden();

  const { searchParams } = new URL(request.url);
  const status   = searchParams.get('status');
  const category = searchParams.get('category');
  const page     = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const limit    = Math.min(100, parseInt(searchParams.get('limit') ?? '20', 10));
  const offset   = (page - 1) * limit;

  try {
    let query = supabase.from('listings_with_stats').select('*', { count: 'exact' });
    if (status)   query = query.eq('status', status);
    if (category) query = query.eq('category', category);
    query = query.order('created_at', { ascending: false }).range(offset, offset + limit - 1);

    const { data, count, error } = await query;
    if (error) throw error;

    const total = count ?? 0;
    return NextResponse.json({
      data: data ?? [],
      meta: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error('[GET /api/admin/listings]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch listings' } }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();
  if (auth.role !== 'admin') return forbidden();

  try {
    const { ids, status, is_featured } = await request.json() as {
      ids?: string[]; status?: string; is_featured?: boolean;
    };

    if (!ids?.length) {
      return NextResponse.json(
        { error: { message: 'ids array is required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const update: Record<string, unknown> = {};
    if (status      !== undefined) update.status      = status;
    if (is_featured !== undefined) update.is_featured = is_featured;

    if (!Object.keys(update).length) {
      return NextResponse.json(
        { error: { message: 'Nothing to update', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const { error } = await supabase.from('listings').update(update).in('id', ids);
    if (error) throw error;

    return NextResponse.json({ success: true, updated: ids.length });
  } catch (err) {
    console.error('[PATCH /api/admin/listings]', err);
    return NextResponse.json({ error: { message: 'Failed to update listings' } }, { status: 500 });
  }
}
