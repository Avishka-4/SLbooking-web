import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuth, unauthorized } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { rows } = await db.query<{
      id: string; email: string; name: string; phone: string;
      location: string; bio: string; avatar_url: string; joined_date: Date;
    }>(
      `SELECT u.id, u.email, p.name, p.phone, p.location, p.bio, p.avatar_url, p.joined_date
       FROM users u JOIN profiles p ON p.id = u.id
       WHERE u.id = $1`,
      [auth.sub],
    );

    if (!rows.length) {
      return NextResponse.json({ error: { message: 'User not found' } }, { status: 404 });
    }

    const u = rows[0];
    return NextResponse.json({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone ?? undefined,
      location: u.location ?? undefined,
      bio: u.bio ?? undefined,
      avatar: u.avatar_url ?? undefined,
      joinedDate: new Date(u.joined_date).toLocaleString('en-US', { month: 'long', year: 'numeric' }),
    });
  } catch (err) {
    console.error('[me]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch user' } }, { status: 500 });
  }
}
