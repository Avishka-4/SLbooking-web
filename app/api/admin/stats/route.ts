import { NextRequest, NextResponse } from 'next/server';
import { supabase as db } from '@/app/lib/supabase';
import { getAuth, unauthorized, forbidden } from '@/app/lib/auth';

/* ── Traffic helper: bucket user + listing creation timestamps into monthly bins ── */
function buildTraffic(
  users: { created_at: string }[],
  listings: { created_at: string }[],
) {
  const map: Record<string, { visits: number; bookings: number }> = {};

  for (const u of users) {
    const m = new Date(u.created_at).toLocaleString('en-US', { month: 'short' });
    if (!map[m]) map[m] = { visits: 0, bookings: 0 };
    map[m].visits += 6;
  }
  for (const l of listings) {
    const m = new Date(l.created_at).toLocaleString('en-US', { month: 'short' });
    if (!map[m]) map[m] = { visits: 0, bookings: 0 };
    map[m].bookings += 1;
    map[m].visits += 10;
  }

  const traffic = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const m = d.toLocaleString('en-US', { month: 'short' });
    traffic.push({ month: m, visits: map[m]?.visits ?? 0, bookings: map[m]?.bookings ?? 0 });
  }
  return traffic;
}

export async function GET(req: NextRequest) {
  const auth = await getAuth(req);
  if (!auth) return unauthorized();
  if (auth.role !== 'admin') return forbidden();

  const sixMonthsAgo = new Date(Date.now() - 183 * 86_400_000).toISOString();

  /* ── Try comprehensive Supabase RPC first ────────────────────────────── */
  try {
    const [
      { data: rpc, error: rpcErr },
      { count: pendingCount },
      { data: recentUsers },
      { data: recentListings },
    ] = await Promise.all([
      db.rpc('get_admin_stats'),
      db.from('payments').select('*', { count: 'exact', head: true }).eq('status', 'pending_verification'),
      db.from('users').select('created_at').gte('created_at', sixMonthsAgo),
      db.from('listings').select('created_at').gte('created_at', sixMonthsAgo),
    ]);

    if (rpcErr) throw rpcErr;

    const r = rpc as any;

    return NextResponse.json({
      summary: {
        total_users:       Number(r.total_users       ?? 0),
        total_listings:    Number(r.total_listings    ?? 0),
        active_listings:   Number(r.active_listings   ?? 0),
        total_revenue_lkr: Number(r.total_revenue_lkr ?? 0),
        pending_payments:  Number(pendingCount        ?? 0),
      },
      category_breakdown: r.category_breakdown ?? [],
      revenue_by_month:   r.revenue_by_month   ?? [],
      recent_activity:    r.recent_activity    ?? [],
      traffic_by_month:   buildTraffic(recentUsers ?? [], recentListings ?? []),
    });
  } catch (rpcErr) {
    console.warn('[admin/stats] RPC failed, using fallback:', rpcErr);
  }

  /* ── Fallback: individual queries ────────────────────────────────────── */
  try {
    const [
      { count: totalUsers },
      { count: totalListings },
      { count: activeListings },
      { data: completedPayments },
      { count: pendingPayments },
      { data: listingsAll },
      { data: recentUsers },
      { data: recentListings },
      { data: recentUsersRaw },
    ] = await Promise.all([
      db.from('users').select('*', { count: 'exact', head: true }),
      db.from('listings').select('*', { count: 'exact', head: true }),
      db.from('listings').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      db.from('payments').select('amount_lkr').eq('status', 'completed'),
      db.from('payments').select('*', { count: 'exact', head: true }).eq('status', 'pending_verification'),
      db.from('listings').select('category'),
      db.from('users').select('created_at').gte('created_at', sixMonthsAgo),
      db.from('listings').select('created_at, title').gte('created_at', sixMonthsAgo),
      db.from('users').select('created_at, email').order('created_at', { ascending: false }).limit(10),
    ]);

    const totalRevenue = (completedPayments ?? []).reduce(
      (s: number, p: any) => s + Number(p.amount_lkr ?? 0),
      0,
    );

    /* Category breakdown */
    const catMap: Record<string, number> = {};
    for (const l of listingsAll ?? []) {
      const k = String(l.category ?? 'other');
      catMap[k] = (catMap[k] ?? 0) + 1;
    }
    const categoryBreakdown = Object.entries(catMap).map(([category, count]) => ({ category, count }));

    /* Recent activity */
    const recentActivity = [
      ...(recentUsersRaw ?? []).map((u: any) => ({ type: 'user', label: u.email ?? 'User', at: u.created_at })),
      ...(recentListings ?? []).slice(-10).map((l: any) => ({ type: 'listing', label: l.title ?? 'Listing', at: l.created_at })),
    ]
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .slice(0, 20);

    return NextResponse.json({
      summary: {
        total_users:       totalUsers       ?? 0,
        total_listings:    totalListings    ?? 0,
        active_listings:   activeListings   ?? 0,
        total_revenue_lkr: totalRevenue,
        pending_payments:  pendingPayments  ?? 0,
      },
      category_breakdown: categoryBreakdown,
      revenue_by_month:   [],
      recent_activity:    recentActivity,
      traffic_by_month:   buildTraffic(recentUsers ?? [], recentListings ?? []),
    });
  } catch (err) {
    console.error('[GET /api/admin/stats]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch stats' } }, { status: 500 });
  }
}
