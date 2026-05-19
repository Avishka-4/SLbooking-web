import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/packages — list active ad packages
export async function GET(_request: NextRequest) {
  try {
    const { rows } = await db.query(
      `SELECT id, name, category, duration_days, price_lkr, is_featured
       FROM ad_packages WHERE is_active=true ORDER BY price_lkr ASC`,
    );
    return NextResponse.json({ data: rows });
  } catch (err) {
    console.error('[GET /api/packages]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch packages' } }, { status: 500 });
  }
}
