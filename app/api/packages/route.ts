import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(_request: NextRequest) {
  try {
    const { data, error } = await supabase
      .from('ad_packages')
      .select('id, name, category, duration_days, price_lkr, is_featured')
      .eq('is_active', true)
      .in('category', ['rental', 'repair', 'lifestyle', 'business', 'land', 'sponsored_image', 'sponsored_video'])
      .order('price_lkr', { ascending: true });
    if (error) throw error;
    return NextResponse.json({ data: data ?? [] });
  } catch (err) {
    console.error('[GET /api/packages]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch packages' } }, { status: 500 });
  }
}
