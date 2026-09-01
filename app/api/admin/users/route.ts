import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { forbidden, getAdminAuth, unauthorized } from '@/lib/auth';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isMissingAuthUser(error: unknown) {
  if (!error || typeof error !== 'object') return false;
  const authError = error as { status?: number; code?: string; message?: string };
  return authError.status === 404
    || authError.code === 'user_not_found'
    || /user.*not found/i.test(authError.message ?? '');
}

export async function GET(request: NextRequest) {
  const auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  const { searchParams } = new URL(request.url);
  const q      = searchParams.get('q');
  const page   = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const limit  = Math.min(100, parseInt(searchParams.get('limit') ?? '20', 10));
  const offset = (page - 1) * limit;

  try {
    const { data, error } = await (supabase.rpc as any)('get_admin_users', {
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
  const auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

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

    const { error } = await (supabase.from('users') as any).update(update).eq('id', user_id);
    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[PATCH /api/admin/users]', err);
    return NextResponse.json({ error: { message: 'Failed to update user' } }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('id');

  if (!userId || !UUID_PATTERN.test(userId)) {
    return NextResponse.json({ error: { message: 'A valid user id is required' } }, { status: 400 });
  }

  try {
    const { data: targetData, error: targetError } = await supabase
      .from('users')
      .select('id, role')
      .eq('id', userId)
      .maybeSingle();
    const target = targetData as { id: string; role: 'user' | 'admin' } | null;

    if (targetError) throw targetError;
    if (!target) {
      return NextResponse.json({ error: { message: 'User account not found' } }, { status: 404 });
    }

    // Admin accounts require a separate, deliberate recovery process. In
    // particular, never let an administrator delete the account they are using.
    if (userId === auth.sub) return forbidden('You cannot delete your own admin account');
    if (target.role === 'admin') return forbidden('Admin accounts cannot be deleted here');

    // Revoke Supabase login credentials first. Custom-auth users do not have an
    // auth.users row, so a not-found response is expected and safe to ignore.
    const { error: authError } = await supabase.auth.admin.deleteUser(userId);
    if (authError && !isMissingAuthUser(authError)) throw authError;

    // The RPC deletes non-FK story data and the public account in one database
    // transaction. Existing FKs then cascade or anonymise related records.
    const { data: deleted, error: deleteError } = await (supabase.rpc as any)('admin_delete_user_account', {
      p_user_id: userId,
    });
    if (deleteError) throw deleteError;
    if (!deleted) {
      return NextResponse.json({ error: { message: 'User account not found' } }, { status: 404 });
    }

    return NextResponse.json({ success: true, deleted_user_id: userId });
  } catch (err) {
    console.error('[DELETE /api/admin/users]', err);
    return NextResponse.json({ error: { message: 'Failed to delete user account' } }, { status: 500 });
  }
}
