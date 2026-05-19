import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuth, unauthorized } from '@/lib/auth';
import { randomUUID } from 'crypto';

// GET /api/payments — list payments for current user
export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { rows } = await db.query(
      `SELECT
         p.id, p.amount_lkr, p.payment_method, p.payment_ref,
         p.status, p.slip_url, p.created_at,
         l.title AS listing_title, l.category AS listing_category,
         pk.name AS package_name, pk.duration_days
       FROM payments p
       LEFT JOIN listings l ON l.id = p.listing_id
       LEFT JOIN ad_packages pk ON pk.id = p.package_id
       WHERE p.user_id = $1
       ORDER BY p.created_at DESC`,
      [auth.sub],
    );
    return NextResponse.json({ data: rows });
  } catch (err) {
    console.error('[GET /api/payments]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch payments' } }, { status: 500 });
  }
}

// POST /api/payments — create a payment record with uploaded slip
// Listing stays inactive until admin verifies the payment slip.
export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const body = await request.json() as {
      listing_id?: string;
      package_id?: string;
      amount_lkr?: number;
      payment_method?: string;
      payment_ref?: string;
      slip_url?: string;
    };
    const { listing_id, package_id, amount_lkr, payment_method, payment_ref, slip_url } = body;

    if (!amount_lkr) {
      return NextResponse.json(
        { error: { message: 'amount_lkr is required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const ref = payment_ref ?? `SLB-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`;
    // Bank transfer with slip goes to pending_verification; everything else stays pending
    const status = slip_url ? 'pending_verification' : 'pending';

    const { rows: [payment] } = await db.query(
      `INSERT INTO payments
         (user_id, listing_id, package_id, amount_lkr, payment_method, payment_ref, status, slip_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING *`,
      [
        auth.sub,
        listing_id ?? null,
        package_id ?? null,
        amount_lkr,
        payment_method ?? 'bank_transfer',
        ref,
        status,
        slip_url ?? null,
      ],
    );

    return NextResponse.json(payment, { status: 201 });
  } catch (err) {
    console.error('[POST /api/payments]', err);
    return NextResponse.json({ error: { message: 'Failed to create payment' } }, { status: 500 });
  }
}
