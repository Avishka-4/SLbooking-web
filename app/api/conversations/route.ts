import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuth, unauthorized } from '@/lib/auth';

// GET /api/conversations — list conversations for current user
export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { rows } = await db.query(
      `SELECT
         c.id, c.listing_id, c.created_at, c.last_message_at,
         l.title AS listing_title, l.category AS listing_category,
         CASE WHEN c.participant_a = $1 THEN c.participant_b ELSE c.participant_a END AS other_user_id,
         op.name AS other_user_name, op.avatar_url AS other_user_avatar,
         (SELECT m.body FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_message,
         (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id AND m.sender_id != $1 AND m.read_at IS NULL) AS unread_count
       FROM conversations c
       JOIN profiles op ON op.id = CASE WHEN c.participant_a = $1 THEN c.participant_b ELSE c.participant_a END
       LEFT JOIN listings l ON l.id = c.listing_id
       WHERE c.participant_a = $1 OR c.participant_b = $1
       ORDER BY COALESCE(c.last_message_at, c.created_at) DESC`,
      [auth.sub],
    );
    return NextResponse.json({ data: rows });
  } catch (err) {
    console.error('[GET /api/conversations]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch conversations' } }, { status: 500 });
  }
}

// POST /api/conversations — start or get existing conversation
export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { other_user_id, listing_id } = await request.json() as {
      other_user_id?: string;
      listing_id?: string;
    };

    if (!other_user_id) {
      return NextResponse.json(
        { error: { message: 'other_user_id is required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }
    if (other_user_id === auth.sub) {
      return NextResponse.json(
        { error: { message: 'Cannot message yourself', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    // Check if conversation already exists
    const { rows: [existing] } = await db.query(
      `SELECT * FROM conversations
       WHERE (participant_a=$1 AND participant_b=$2) OR (participant_a=$2 AND participant_b=$1)
       ${listing_id ? 'AND listing_id=$3' : ''}
       LIMIT 1`,
      listing_id ? [auth.sub, other_user_id, listing_id] : [auth.sub, other_user_id],
    );

    if (existing) return NextResponse.json(existing);

    const { rows: [conv] } = await db.query(
      `INSERT INTO conversations (participant_a, participant_b, listing_id)
       VALUES ($1,$2,$3)
       RETURNING *`,
      [auth.sub, other_user_id, listing_id ?? null],
    );

    return NextResponse.json(conv, { status: 201 });
  } catch (err) {
    console.error('[POST /api/conversations]', err);
    return NextResponse.json({ error: { message: 'Failed to create conversation' } }, { status: 500 });
  }
}
