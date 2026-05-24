import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuth, unauthorized, forbidden } from '@/lib/auth';

// GET /api/conversations/[id]/messages
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    // Verify participation
    const { rows: [conv] } = await db.query(
      'SELECT id FROM conversations WHERE id=$1 AND (participant_a=$2 OR participant_b=$2)',
      [params.id, auth.sub],
    );
    if (!conv) return forbidden('Not a participant in this conversation');

    const { searchParams } = new URL(request.url);
    const before = searchParams.get('before');
    const since = searchParams.get('since'); // ISO timestamp — returns only messages newer than this
    const limit = Math.min(100, parseInt(searchParams.get('limit') ?? '50', 10));

    const { rows } = await db.query(
      `SELECT m.*, p.name AS sender_name, p.avatar_url AS sender_avatar
       FROM messages m
       LEFT JOIN profiles p ON p.id = m.sender_id
       WHERE m.conversation_id = $1
       ${before ? 'AND m.created_at < $3' : ''}
       ${since  ? 'AND m.created_at > $3' : ''}
       ORDER BY m.created_at DESC
       LIMIT $2`,
      (before || since) ? [params.id, limit, before ?? since] : [params.id, limit],
    );

    // Mark messages from other user as read
    await db.query(
      `UPDATE messages SET read_at = NOW()
       WHERE conversation_id=$1 AND sender_id!=$2 AND read_at IS NULL`,
      [params.id, auth.sub],
    ).catch(() => {});

    return NextResponse.json({ data: rows.reverse() });
  } catch (err) {
    console.error('[GET /api/conversations/[id]/messages]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch messages' } }, { status: 500 });
  }
}

// POST /api/conversations/[id]/messages
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { rows: [conv] } = await db.query(
      'SELECT id, participant_a, participant_b FROM conversations WHERE id=$1 AND (participant_a=$2 OR participant_b=$2)',
      [params.id, auth.sub],
    );
    if (!conv) return forbidden('Not a participant in this conversation');

    const { body, attachment_url } = await request.json() as {
      body?: string;
      attachment_url?: string;
    };

    if (!body?.trim() && !attachment_url) {
      return NextResponse.json(
        { error: { message: 'Message body or attachment required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const client = await db.connect();
    try {
      await client.query('BEGIN');

      const { rows: [message] } = await client.query(
        `INSERT INTO messages (conversation_id, sender_id, body, attachment_url)
         VALUES ($1,$2,$3,$4)
         RETURNING *`,
        [params.id, auth.sub, body ?? '', attachment_url ?? null],
      );

      await client.query(
        'UPDATE conversations SET last_message_at=NOW() WHERE id=$1',
        [params.id],
      );

      await client.query('COMMIT');

      const { rows: [profile] } = await db.query(
        'SELECT name, avatar_url FROM profiles WHERE id=$1',
        [auth.sub],
      );

      return NextResponse.json(
        { ...message, sender_name: profile?.name, sender_avatar: profile?.avatar_url },
        { status: 201 },
      );
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('[POST /api/conversations/[id]/messages]', err);
    return NextResponse.json({ error: { message: 'Failed to send message' } }, { status: 500 });
  }
}
