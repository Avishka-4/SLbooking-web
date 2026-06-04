import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, unauthorized, forbidden } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();
  if (auth.role !== 'admin') return forbidden();

  const { searchParams } = new URL(request.url);
  const q      = searchParams.get('q');
  const page   = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const limit  = Math.min(100, parseInt(searchParams.get('limit') ?? '20', 10));
  const offset = (page - 1) * limit;

  try {
    const { data, error } = await supabase.rpc('get_admin_users', {
      p_q:      q ?? null,
      p_limit:  limit,
      p_offset: offset,
    });
    if (error) throw error;

    const rows  = data ?? [];
    const total = rows.length > 0 ? Number((rows[0] as any).total ?? 0) : 0;

    return NextResponse.json({
      data: rows.map((r: any) => { const { total: _, ...rest } = r; return rest; }),
      meta: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error('[GET /api/admin/users]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch users' } }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();
  if (auth.role !== 'admin') return forbidden();

  try {
    const { user_id, role, is_verified } = await request.json() as {
      user_id?: string; role?: 'user' | 'admin'; is_verified?: boolean;
    };
    if (!user_id) {
      return NextResponse.json({ error: { message: 'user_id required' } }, { status: 400 });
    }

    const update: Record<string, unknown> = {};
    if (role        !== undefined) update.role        = role;
    if (is_verified !== undefined) update.is_verified = is_verified;

    if (!Object.keys(update).length) {
      return NextResponse.json({ error: { message: 'Nothing to update' } }, { status: 400 });
    }

    const { error } = await supabase.from('users').update(update).eq('id', user_id);
    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[PATCH /api/admin/users]', err);
    return NextResponse.json({ error: { message: 'Failed to update user' } }, { status: 500 });
  }
}
