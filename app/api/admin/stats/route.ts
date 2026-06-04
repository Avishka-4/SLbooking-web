import { NextRequest, NextResponse } from 'next/server';
import { supabase as db } from '@/app/lib/supabase';
import { getAuth, unauthorized, forbidden } from '@/app/lib/auth';

export async function GET(req: NextRequest) {
  const auth = await getAuth(req);
  if (!auth) return unauthorized();
  if (auth.role !== 'admin') return forbidden();

  const [{ count: totalUsers }, { count: activeListings }, { count: pendingPayments }] = await Promise.all([
    db.from('users').select('*', { count: 'exact', head: true }).eq('role', 'user'),
    db.from('listings').select('*', { count: 'exact', head: true }).eq('is_active', true),
    db.from('payments').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
  ]);

  return NextResponse.json({
    totalUsers: totalUsers ?? 0,
    activeListings: activeListings ?? 0,
    pendingPayments: pendingPayments ?? 0,
  });
}
