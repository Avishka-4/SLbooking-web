import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuth, unauthorized, forbidden } from '@/lib/auth';

// GET /api/admin/payments — list all payments (pending_verification first)
export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();
  if (auth.role !== 'admin') return forbidden();

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') ?? 'pending_verification';
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const limit = Math.min(50, parseInt(searchParams.get('limit') ?? '20', 10));
  const offset = (page - 1) * limit;

  try {
    const { rows } = await db.query(
      `SELECT
         p.id, p.amount_lkr, p.payment_method, p.payment_ref,
         p.status, p.slip_url, p.created_at,
         pr.name AS user_name, u.email AS user_email,
         l.title AS listing_title, l.category AS listing_category,
         pk.name AS package_name, pk.duration_days, pk.is_featured
       FROM payments p
       LEFT JOIN users u ON u.id = p.user_id
       LEFT JOIN profiles pr ON pr.id = p.user_id
       LEFT JOIN listings l ON l.id = p.listing_id
       LEFT JOIN ad_packages pk ON pk.id = p.package_id
       WHERE ($1 = 'all' OR p.status = $1)
       ORDER BY
         CASE WHEN p.status = 'pending_verification' THEN 0 ELSE 1 END,
         p.created_at DESC
       LIMIT $2 OFFSET $3`,
      [status, limit, offset],
    );

    const { rows: [{ count }] } = await db.query(
      `SELECT COUNT(*) FROM payments WHERE ($1 = 'all' OR status = $1)`,
      [status],
    );

    return NextResponse.json({ data: rows, total: parseInt(count, 10), page, limit });
  } catch (err) {
    console.error('[GET /api/admin/payments]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch payments' } }, { status: 500 });
  }
}

// PATCH /api/admin/payments — verify or reject a payment
// Body: { id: string, action: 'verify' | 'reject' }
// On verify: payment → completed, listing → active with expiry from package
// On reject: payment → failed, listing stays inactive
export async function PATCH(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();
  if (auth.role !== 'admin') return forbidden();

  try {
    const { id, action } = await request.json() as { id?: string; action?: 'verify' | 'reject' };

    if (!id || !action || !['verify', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: { message: 'id and action (verify|reject) are required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const { rows: [payment] } = await db.query(
      'SELECT * FROM payments WHERE id=$1',
      [id],
    );
    if (!payment) {
      return NextResponse.json({ error: { message: 'Payment not found' } }, { status: 404 });
    }

    const client = await db.connect();
    try {
      await client.query('BEGIN');

      if (action === 'verify') {
        await client.query(
          `UPDATE payments SET status='completed' WHERE id=$1`,
          [id],
        );

        if (payment.listing_id && payment.package_id) {
          const { rows: [pkg] } = await client.query(
            'SELECT duration_days, is_featured FROM ad_packages WHERE id=$1',
            [payment.package_id],
          );
          if (pkg) {
            await client.query(
              `UPDATE listings
               SET status='active', is_featured=$2,
                   expires_at = NOW() + INTERVAL '1 day' * $3
               WHERE id=$1`,
              [payment.listing_id, pkg.is_featured, pkg.duration_days],
            );
          }
        } else if (payment.listing_id) {
          // No package linked — just activate with 30-day default
          await client.query(
            `UPDATE listings SET status='active', expires_at=NOW() + INTERVAL '30 days' WHERE id=$1`,
            [payment.listing_id],
          );
        }
      } else {
        await client.query(
          `UPDATE payments SET status='failed' WHERE id=$1`,
          [id],
        );
      }

      await client.query('COMMIT');

      const { rows: [updated] } = await db.query('SELECT * FROM payments WHERE id=$1', [id]);
      return NextResponse.json(updated);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('[PATCH /api/admin/payments]', err);
    return NextResponse.json({ error: { message: 'Failed to update payment' } }, { status: 500 });
  }
}
