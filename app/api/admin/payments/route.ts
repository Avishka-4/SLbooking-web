import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAdminAuth, unauthorized, forbidden } from '@/lib/auth';
import { sendPaymentApprovedEmail, sendPaymentRejectedEmail } from '@/app/lib/mailer';

export async function GET(request: NextRequest) {
  const auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') ?? 'pending_verification';
  const page   = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const limit  = Math.min(50, parseInt(searchParams.get('limit') ?? '20', 10));
  const offset = (page - 1) * limit;

  try {
    let query = supabase
      .from('payments')
      .select(`
        id, listing_id, amount_lkr, payment_method, payment_ref, status, slip_url, duration_days, created_at,
        users!payments_user_id_fkey(email, profiles(name)),
        listings!payments_listing_id_fkey(title, category),
        ad_packages!payments_package_id_fkey(name, duration_days, is_featured)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status !== 'all') query = query.eq('status', status);

    const { data, count, error } = await query;
    if (error) throw error;

    const rows = (data ?? []).map((p: any) => ({
      id: p.id, amount_lkr: p.amount_lkr, payment_method: p.payment_method,
      payment_ref: p.payment_ref, status: p.status, slip_url: p.slip_url, created_at: p.created_at,
      listing_id:       p.listing_id,
      user_email:       p.users?.email,
      user_name:        p.users?.profiles?.name,
      listing_title:    p.listings?.title,
      listing_category: p.listings?.category,
      package_name:     p.ad_packages?.name,
      duration_days:    p.duration_days ?? p.ad_packages?.duration_days,
      is_featured:      p.ad_packages?.is_featured,
    }));

    return NextResponse.json({ data: rows, total: count ?? 0, page, limit });
  } catch (err) {
    console.error('[GET /api/admin/payments]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch payments' } }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  try {
    const { id, action, reason } = await request.json() as { id?: string; action?: 'verify' | 'reject'; reason?: string };

    if (!id || !action || !['verify', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: { message: 'id and action (verify|reject) are required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    // Fetch payment + user details before RPC so we can send notification email
    const { data: paymentRow } = await supabase
      .from('payments')
      .select(`
        id, amount_lkr, payment_ref, created_at,
        users!payments_user_id_fkey(email, profiles(name)),
        listings!payments_listing_id_fkey(title),
        ad_packages!payments_package_id_fkey(name)
      `)
      .eq('id', id)
      .maybeSingle();

    const { data, error } = await supabase.rpc('verify_payment', {
      p_payment_id: id,
      p_action:     action,
    });
    if (error) throw error;

    // Fire-and-forget email notification to the user
    if (paymentRow) {
      const userEmail   = (paymentRow as any).users?.email as string | undefined;
      const userName    = ((paymentRow as any).users?.profiles?.name as string) ?? 'User';
      const listingTitle = (paymentRow as any).listings?.title as string | null ?? null;
      const pkgName     = (paymentRow as any).ad_packages?.name as string | null ?? null;

      if (userEmail) {
        const details = {
          ref:         (paymentRow as any).payment_ref ?? id,
          amount:      Number((paymentRow as any).amount_lkr ?? 0),
          listing:     listingTitle,
          packageName: pkgName,
          date:        new Date((paymentRow as any).created_at).toLocaleDateString('en-US', { dateStyle: 'medium' }),
          reason,
        };

        if (action === 'verify') {
          sendPaymentApprovedEmail(userEmail, userName, details).catch((e) =>
            console.error('[sendPaymentApprovedEmail]', e),
          );
        } else {
          sendPaymentRejectedEmail(userEmail, userName, details).catch((e) =>
            console.error('[sendPaymentRejectedEmail]', e),
          );
        }
      }
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('[PATCH /api/admin/payments]', err);
    return NextResponse.json({ error: { message: 'Failed to update payment' } }, { status: 500 });
  }
}
