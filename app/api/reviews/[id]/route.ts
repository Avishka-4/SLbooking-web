import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuth, unauthorized, forbidden } from '@/lib/auth';

// DELETE /api/reviews/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { rows: [review] } = await db.query(
      'SELECT id, reviewer_id FROM reviews WHERE id = $1',
      [params.id],
    );
    if (!review) return NextResponse.json({ error: { message: 'Review not found' } }, { status: 404 });
    if (review.reviewer_id !== auth.sub && auth.role !== 'admin') return forbidden();

    await db.query('DELETE FROM reviews WHERE id = $1', [params.id]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[DELETE /api/reviews/[id]]', err);
    return NextResponse.json({ error: { message: 'Failed to delete review' } }, { status: 500 });
  }
}
