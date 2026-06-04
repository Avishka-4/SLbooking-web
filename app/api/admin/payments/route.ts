import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, unauthorized, forbidden } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();
  if (auth.role !== 'admin') return forbidden();

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') ?? 'pending_verification';
  const page   = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const limit  = Math.min(50, parseInt(searchParams.get('limit') ?? '20', 10));
  const offset = (page - 1) * limit;

  try {
    let query = supabase
      .from('payments')
      .select(`
        id, amount_lkr, payment_method, payment_ref, status, slip_url, created_at,
        users!payments_user_id_fkey(email),
        profiles!payments_user_id_fkey(name),
        listings(title, category),
        ad_packages(name, duration_days, is_featured)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status !== 'all') query = query.eq('status', status);

    const { data, count, error } = await query;
    if (error) throw error;

    const rows = (data ?? []).map((p: any) => ({
      id: p.id, amount_lkr: p.amount_lkr, payment_method: p.payment_method,
      payment_ref: p.payment_ref, status: p.status, slip_url: p.slip_url, created_at: p.created_at,
      user_email:       p.users?.email,
      user_name:        p.profiles?.name,
      listing_title:    p.listings?.title,
      listing_category: p.listings?.category,
      package_name:     p.ad_packages?.name,
      duration_days:    p.ad_packages?.duration_days,
      is_featured:      p.ad_packages?.is_featured,
    }));

    return NextResponse.json({ data: rows, total: count ?? 0, page, limit });
  } catch (err) {
    console.error('[GET /api/admin/payments]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch payments' } }, { status: 500 });
  }
}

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

    const { data, error } = await supabase.rpc('verify_payment', {
      p_payment_id: id,
      p_action:     action,
    });
    if (error) throw error;

    return NextResponse.json(data);
  } catch (err) {
    console.error('[PATCH /api/admin/payments]', err);
    return NextResponse.json({ error: { message: 'Failed to update payment' } }, { status: 500 });
  }
}
