import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, unauthorized, forbidden } from '@/lib/auth';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { data: review } = await supabase
      .from('reviews').select('id, reviewer_id').eq('id', params.id).maybeSingle();
    if (!review) return NextResponse.json({ error: { message: 'Review not found' } }, { status: 404 });
    if (review.reviewer_id !== auth.sub && auth.role !== 'admin') return forbidden();

    await supabase.from('reviews').delete().eq('id', params.id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[DELETE /api/reviews/[id]]', err);
    return NextResponse.json({ error: { message: 'Failed to delete review' } }, { status: 500 });
  }
}
