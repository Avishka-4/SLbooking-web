import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuth, unauthorized, forbidden } from '@/lib/auth';

// GET /api/admin/users?page=&limit=&q=
export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();
  if (auth.role !== 'admin') return forbidden();

  const { searchParams } = new URL(request.url);
  const q     = searchParams.get('q');
  const page  = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const limit = Math.min(100, parseInt(searchParams.get('limit') ?? '20', 10));
  const offset = (page - 1) * limit;

  try {
    const params: (string | number)[] = [];
    let idx = 1;
    const where = q
      ? `WHERE u.email ILIKE $${idx++} OR p.name ILIKE $${(params.push(`%${q}%`), idx++)}`
      : '';
    if (q) { params[0] = `%${q}%`; params[1] = `%${q}%`; }

    const [countRes, rows] = await Promise.all([
      db.query<{ total: string }>(`SELECT COUNT(*) AS total FROM users u JOIN profiles p ON p.id=u.id ${where}`, q ? [params[0], params[1]] : []),
      db.query(
        `SELECT u.id, u.email, u.role, u.is_verified, u.created_at,
                p.name, p.phone, p.location, p.avatar_url,
                (SELECT COUNT(*) FROM listings l WHERE l.user_id=u.id) AS listing_count
         FROM users u JOIN profiles p ON p.id=u.id
         ${where}
         ORDER BY u.created_at DESC
         LIMIT $${idx} OFFSET $${idx + 1}`,
        q ? [...params, limit, offset] : [limit, offset],
      ),
    ]);

    return NextResponse.json({
      data: rows.rows,
      meta: {
        page, limit,
        total: parseInt(countRes.rows[0].total, 10),
        pages: Math.ceil(parseInt(countRes.rows[0].total, 10) / limit),
      },
    });
  } catch (err) {
    console.error('[GET /api/admin/users]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch users' } }, { status: 500 });
  }
}

// PATCH /api/admin/users/[id] — update role or verification
export async function PATCH(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();
  if (auth.role !== 'admin') return forbidden();

  try {
    const { user_id, role, is_verified } = await request.json() as {
      user_id?: string;
      role?: 'user' | 'admin';
      is_verified?: boolean;
    };
    if (!user_id) {
      return NextResponse.json({ error: { message: 'user_id required' } }, { status: 400 });
    }

    const sets: string[] = [];
    const vals: unknown[] = [];
    let idx = 1;
    if (role !== undefined)        { sets.push(`role=$${idx++}`); vals.push(role); }
    if (is_verified !== undefined) { sets.push(`is_verified=$${idx++}`); vals.push(is_verified); }
    if (!sets.length) {
      return NextResponse.json({ error: { message: 'Nothing to update' } }, { status: 400 });
    }

    vals.push(user_id);
    await db.query(`UPDATE users SET ${sets.join(', ')} WHERE id=$${idx}`, vals);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[PATCH /api/admin/users]', err);
    return NextResponse.json({ error: { message: 'Failed to update user' } }, { status: 500 });
  }
}
