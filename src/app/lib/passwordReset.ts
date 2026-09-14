import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';

export class PasswordResetError extends Error {
  constructor(message: string, public readonly status: number, public readonly code: string) {
    super(message);
  }
}

export interface PasswordResetStore {
  issue(email: string, tokenHash: string): Promise<boolean>;
  revoke(tokenHash: string): Promise<void>;
  findActive(tokenHash: string): Promise<{ user_id: string } | null>;
  complete(userId: string, tokenHash: string, passwordHash: string): Promise<boolean>;
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
const invalidToken = () => new PasswordResetError('This reset link is invalid or has expired. Please request a new link.', 400, 'INVALID_TOKEN');

export function createPasswordResetService(store: PasswordResetStore, sendEmail: (email: string, token: string) => Promise<void>) {
  return {
    async request(emailInput: unknown): Promise<void> {
      const email = typeof emailInput === 'string' ? emailInput.trim().toLowerCase() : '';
      if (!email || email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new PasswordResetError('Please enter a valid email address.', 400, 'VALIDATION_ERROR');
      }
      const token = randomBytes(32).toString('hex');
      const tokenHash = hashToken(token);
      // Unknown accounts and throttled requests receive the same accepted response.
      if (!await store.issue(email, tokenHash)) return;
      try {
        await sendEmail(email, token);
      } catch (error) {
        // Keep the row for throttling, but make the undelivered link unusable.
        await store.revoke(tokenHash).catch(() => {});
        const detail = error as { code?: string; responseCode?: number };
        console.error('[password-reset] Email delivery failed', { code: detail?.code, responseCode: detail?.responseCode });
        throw new PasswordResetError('We could not send the reset email right now. Please try again later or contact support.', 503, 'EMAIL_DELIVERY_FAILED');
      }
    },
    async confirm(tokenInput: unknown, password: unknown): Promise<void> {
      if (typeof tokenInput !== 'string' || !/^[a-f0-9]{64}$/.test(tokenInput)) throw invalidToken();
      if (typeof password !== 'string' || password.length < 8) {
        throw new PasswordResetError('Password must be at least 8 characters.', 400, 'VALIDATION_ERROR');
      }
      // bcrypt only uses the first 72 bytes. Reject silently truncated passwords.
      if (Buffer.byteLength(password, 'utf8') > 72) {
        throw new PasswordResetError('Password is too long. Please use a shorter password (maximum 72 UTF-8 bytes).', 400, 'VALIDATION_ERROR');
      }
      const tokenHash = hashToken(tokenInput);
      const record = await store.findActive(tokenHash);
      if (!record) throw invalidToken();
      const passwordHash = await bcrypt.hash(password, 12);
      // The database rechecks and consumes the token in the password-update transaction.
      if (!await store.complete(record.user_id, tokenHash, passwordHash)) throw invalidToken();
    },
  };
}

/** Uses the same public.users table as /api/auth/login and /api/auth/register. */
export function createPasswordResetStore(db: any): PasswordResetStore {
  return {
    async issue(email, tokenHash) {
      const { data, error } = await db.rpc('issue_password_reset', { p_email: email, p_token_hash: tokenHash });
      if (error) throw error;
      return data === true;
    },
    async revoke(tokenHash) {
      const { error } = await db.from('password_reset_tokens')
        .update({ used_at: new Date().toISOString() }).eq('token_hash', tokenHash).is('used_at', null);
      if (error) throw error;
    },
    async findActive(tokenHash) {
      const { data, error } = await db.from('password_reset_tokens').select('user_id')
        .eq('token_hash', tokenHash).is('used_at', null)
        .gt('expires_at', new Date().toISOString()).maybeSingle();
      if (error) throw error;
      return data;
    },
    async complete(userId, tokenHash, passwordHash) {
      const { error } = await db.rpc('confirm_reset_password', {
        p_user_id: userId, p_token_hash: tokenHash, p_password_hash: passwordHash,
      });
      if (error?.message === 'INVALID_RESET_TOKEN') return false;
      if (error) throw error;
      return true;
    },
  };
}
