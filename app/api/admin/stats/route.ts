import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuth, unauthorized, forbidden } from '@/lib/auth';

// GET /api/admin/stats
export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();
  if (auth.role !== 'admin') return forbidden();

  try {
    const [users, listings, activeListings, totalRevenue, recentActivity] = await Promise.all([
      db.query<{ count: string }>('SELECT COUNT(*) AS count FROM users'),
      db.query<{ count: string }>('SELECT COUNT(*) AS count FROM listings'),
      db.query<{ count: string }>("SELECT COUNT(*) AS count FROM listings WHERE status='active'"),
      db.query<{ total: string }>('SELECT COALESCE(SUM(amount_lkr),0) AS total FROM payments WHERE status=\'completed\''),
      db.query(
        `SELECT 'user' AS type, u.email AS label, u.created_at AS at FROM users u
         UNION ALL
         SELECT 'listing' AS type, l.title AS label, l.created_at AS at FROM listings l
         ORDER BY at DESC LIMIT 20`,
      ),
    ]);

    const categoryBreakdown = await db.query(
      `SELECT category, COUNT(*) AS count, COUNT(*) FILTER (WHERE status='active') AS active
       FROM listings GROUP BY category`,
    );

    const districtBreakdown = await db.query(
      `SELECT district, COUNT(*) AS count FROM listings WHERE status='active'
       GROUP BY district ORDER BY count DESC LIMIT 10`,
    );

    const revenueByMonth = await db.query(
      `SELECT TO_CHAR(created_at,'YYYY-MM') AS month, SUM(amount_lkr) AS revenue
       FROM payments WHERE status='completed'
       GROUP BY month ORDER BY month DESC LIMIT 12`,
    );

    return NextResponse.json({
      summary: {
        total_users: parseInt(users.rows[0].count, 10),
        total_listings: parseInt(listings.rows[0].count, 10),
        active_listings: parseInt(activeListings.rows[0].count, 10),
        total_revenue_lkr: parseFloat(totalRevenue.rows[0].total),
      },
      category_breakdown: categoryBreakdown.rows,
      district_breakdown: districtBreakdown.rows,
      revenue_by_month: revenueByMonth.rows.reverse(),
      recent_activity: recentActivity.rows,
    });
  } catch (err) {
    console.error('[GET /api/admin/stats]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch stats' } }, { status: 500 });
  }
}
