import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { generateToken, hashToken } from '@/lib/tokens';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { email?: string };
    const email = body.email?.toLowerCase().trim();
    if (!email) {
      return NextResponse.json(
        { error: { message: 'Email is required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    // Always return 202 — don't reveal whether the email exists
    const { rows } = await db.query<{ id: string }>('SELECT id FROM users WHERE email = $1', [email]);
    if (rows.length) {
      const raw = generateToken();
      const expiresAt = new Date(Date.now() + 3_600_000); // 1 hour
      await db.query(
        `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
         VALUES ($1, $2, $3)
         ON CONFLICT DO NOTHING`,
        [rows[0].id, hashToken(raw), expiresAt],
      );
      // TODO (Phase 6): Send email with reset link: /reset-password?token=${raw}
      if (process.env.NODE_ENV !== 'production') {
        console.log(`[dev] Password reset token for ${email}: ${raw}`);
      }
    }

    return NextResponse.json({ ok: true }, { status: 202 });
  } catch (err) {
    console.error('[reset-password]', err);
    return NextResponse.json({ error: { message: 'Request failed' } }, { status: 500 });
  }
}
