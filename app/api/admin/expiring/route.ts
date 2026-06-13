import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAdminAuth, unauthorized } from '@/lib/auth';

// GET /api/admin/expiring
// Returns all active listings with expires_at set, sorted soonest-first.
// Includes host_phone for admin contact purposes.
export async function GET(request: NextRequest) {
  const auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  const { searchParams } = new URL(request.url);
  const withinHours = Math.min(720, parseInt(searchParams.get('within_hours') ?? '168', 10)); // default 7 days

  const cutoff = new Date(Date.now() + withinHours * 60 * 60 * 1000).toISOString();

  try {
    const { data, error } = await supabase
      .from('listings_with_stats')
      .select('id, title, category, district, province, status, expires_at, host_name, host_phone, host_email, images, is_featured, view_count, avg_rating')
      .eq('status', 'active')
      .not('expires_at', 'is', null)
      .lte('expires_at', cutoff)
      .order('expires_at', { ascending: true });

    if (error) throw error;

    return NextResponse.json({ data: data ?? [] });
  } catch (err) {
    console.error('[GET /api/admin/expiring]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch expiring listings' } }, { status: 500 });
  }
}
