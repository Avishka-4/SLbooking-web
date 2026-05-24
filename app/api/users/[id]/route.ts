import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { rows } = await db.query<{
      id: string; name: string; avatar_url: string; bio: string; joined_date: Date;
    }>(
      `SELECT p.id, p.name, p.avatar_url, p.bio, p.joined_date
       FROM profiles p JOIN users u ON u.id = p.id
       WHERE p.id = $1`,
      [id],
    );

    if (!rows.length) {
      return NextResponse.json({ error: { message: 'User not found' } }, { status: 404 });
    }

    const u = rows[0];
    return NextResponse.json({
      id: u.id,
      name: u.name,
      avatar: u.avatar_url ?? undefined,
      bio: u.bio ?? undefined,
      joinedDate: new Date(u.joined_date).toLocaleString('en-US', { month: 'long', year: 'numeric' }),
    });
  } catch (err) {
    console.error('[users/:id]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch user' } }, { status: 500 });
  }
}
