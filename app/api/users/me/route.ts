import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuth, unauthorized } from '@/lib/auth';

export async function PATCH(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const body = await request.json() as {
      name?: string;
      phone?: string;
      location?: string;
      bio?: string;
      avatar?: string;
    };

    const fields: string[] = [];
    const values: unknown[] = [];
    let i = 1;

    if (body.name !== undefined)     { fields.push(`name = $${i++}`);       values.push(body.name.trim()); }
    if (body.phone !== undefined)    { fields.push(`phone = $${i++}`);      values.push(body.phone.trim()); }
    if (body.location !== undefined) { fields.push(`location = $${i++}`);   values.push(body.location.trim()); }
    if (body.bio !== undefined)      { fields.push(`bio = $${i++}`);        values.push(body.bio.trim()); }
    if (body.avatar !== undefined)   { fields.push(`avatar_url = $${i++}`); values.push(body.avatar); }

    if (fields.length === 0) {
      return NextResponse.json({ error: { message: 'No fields to update' } }, { status: 400 });
    }

    values.push(auth.sub);
    await db.query(
      `UPDATE profiles SET ${fields.join(', ')} WHERE id = $${i}`,
      values,
    );

    const { rows } = await db.query<{
      id: string; email: string; name: string; phone: string;
      location: string; bio: string; avatar_url: string; joined_date: Date;
    }>(
      `SELECT u.id, u.email, p.name, p.phone, p.location, p.bio, p.avatar_url, p.joined_date
       FROM users u JOIN profiles p ON p.id = u.id WHERE u.id = $1`,
      [auth.sub],
    );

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
    console.error('[users/me PATCH]', err);
    return NextResponse.json({ error: { message: 'Update failed' } }, { status: 500 });
  }
}
