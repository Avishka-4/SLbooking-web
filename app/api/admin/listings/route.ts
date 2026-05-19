import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuth, unauthorized, forbidden } from '@/lib/auth';

// GET /api/admin/listings?status=&category=&page=&limit=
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
    const conditions: string[] = [];
    const params: (string | number)[] = [];
    let idx = 1;
    if (status)   { conditions.push(`l.status = $${idx++}`); params.push(status); }
    if (category) { conditions.push(`l.category = $${idx++}`); params.push(category); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [countRes, rows] = await Promise.all([
      db.query<{ total: string }>(`SELECT COUNT(*) AS total FROM listings l ${where}`, params),
      db.query(
        `SELECT l.*, p.name AS host_name, p.email AS host_email
         FROM listings l JOIN profiles p ON p.id = l.user_id
         ${where}
         ORDER BY l.created_at DESC
         LIMIT $${idx++} OFFSET $${idx}`,
        [...params, limit, offset],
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
    console.error('[GET /api/admin/listings]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch listings' } }, { status: 500 });
  }
}

// PATCH /api/admin/listings — bulk update status
export async function PATCH(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();
  if (auth.role !== 'admin') return forbidden();

  try {
    const { ids, status, is_featured } = await request.json() as {
      ids?: string[];
      status?: string;
      is_featured?: boolean;
    };

    if (!ids?.length) {
      return NextResponse.json(
        { error: { message: 'ids array is required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const sets: string[] = [];
    const vals: unknown[] = [];
    let idx = 1;
    if (status !== undefined)      { sets.push(`status=$${idx++}`); vals.push(status); }
    if (is_featured !== undefined) { sets.push(`is_featured=$${idx++}`); vals.push(is_featured); }

    if (!sets.length) {
      return NextResponse.json(
        { error: { message: 'Nothing to update', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    vals.push(ids);
    await db.query(
      `UPDATE listings SET ${sets.join(', ')} WHERE id = ANY($${idx}::uuid[])`,
      vals,
    );

    return NextResponse.json({ success: true, updated: ids.length });
  } catch (err) {
    console.error('[PATCH /api/admin/listings]', err);
    return NextResponse.json({ error: { message: 'Failed to update listings' } }, { status: 500 });
  }
}
