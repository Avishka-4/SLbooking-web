import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAdminAuth, unauthorized } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  const { searchParams } = new URL(request.url);
  const limit  = Math.min(100, parseInt(searchParams.get('limit') ?? '60', 10));
  const perType = Math.ceil(limit / 3);

  try {
    const [paymentsRes, listingsRes, usersRes] = await Promise.all([
      // Recent payments with user + listing info
      supabase
        .from('payments')
        .select(`
          id, amount_lkr, status, payment_ref, slip_url, created_at,
          users!payments_user_id_fkey(email, profiles(name, avatar_url)),
          listings!payments_listing_id_fkey(title, category),
          ad_packages!payments_package_id_fkey(name)
        `)
        .order('created_at', { ascending: false })
        .limit(perType),

      // Recent listings
      supabase
        .from('listings')
        .select(`
          id, title, category, status, created_at,
          users!listings_user_id_fkey(email, profiles(name, avatar_url))
        `)
        .order('created_at', { ascending: false })
        .limit(perType),

      // Recent user signups
      supabase
        .from('profiles')
        .select('id, name, avatar_url, created_at')
        .order('created_at', { ascending: false })
        .limit(perType),
    ]);

    const activities: any[] = [];

    for (const p of (paymentsRes.data ?? [])) {
      const row = p as any;
      activities.push({
        id:             `payment-${row.id}`,
        type:           'payment',
        user_name:      row.users?.profiles?.name  ?? 'Unknown User',
        user_email:     row.users?.email            ?? '',
        user_avatar:    row.users?.profiles?.avatar_url ?? null,
        description:    row.listings?.title
                          ? `Payment for "${row.listings.title}"`
                          : row.ad_packages?.name
                          ? `Ad package: ${row.ad_packages.name}`
                          : 'Payment submitted',
        created_at:     row.created_at,
        payment_id:     row.id,
        payment_amount: row.amount_lkr,
        payment_status: row.status,
        payment_ref:    row.payment_ref,
        slip_url:       row.slip_url,
        listing_category: row.listings?.category ?? null,
      });
    }

    for (const l of (listingsRes.data ?? [])) {
      const row = l as any;
      activities.push({
        id:          `listing-${row.id}`,
        type:        'listing',
        user_name:   row.users?.profiles?.name ?? 'Unknown User',
        user_email:  row.users?.email           ?? '',
        user_avatar: row.users?.profiles?.avatar_url ?? null,
        description: `New ${row.category} listing: "${row.title}"`,
        created_at:  row.created_at,
        listing_id:  row.id,
        listing_category: row.category,
      });
    }

    for (const u of (usersRes.data ?? [])) {
      const row = u as any;
      activities.push({
        id:          `signup-${row.id}`,
        type:        'signup',
        user_name:   row.name  ?? 'New User',
        user_email:  '',
        user_avatar: row.avatar_url ?? null,
        description: 'New user registered',
        created_at:  row.created_at,
      });
    }

    // Sort combined list by created_at descending and take top `limit`
    activities.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return NextResponse.json({ data: activities.slice(0, limit) });
  } catch (err) {
    console.error('[GET /api/admin/activity]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch activity' } }, { status: 500 });
  }
}
