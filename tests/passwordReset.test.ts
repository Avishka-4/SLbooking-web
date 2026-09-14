import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import bcrypt from 'bcryptjs';
import { createPasswordResetService, createPasswordResetStore, PasswordResetError, type PasswordResetStore } from '../src/app/lib/passwordReset';

const digest = (value: string) => createHash('sha256').update(value).digest('hex');

function fixture() {
  const state = { email: '', tokenHash: '', rawToken: '', passwordHash: '', active: false, sends: 0, writes: 0 };
  const store: PasswordResetStore = {
    async issue(email, tokenHash) {
      state.email = email;
      state.tokenHash = tokenHash;
      state.active = true;
      return true;
    },
    async revoke(tokenHash) { if (tokenHash === state.tokenHash) state.active = false; },
    async findActive(tokenHash) { return state.active && tokenHash === state.tokenHash ? { user_id: 'account-id' } : null; },
    async complete(userId, tokenHash, passwordHash) {
      if (userId !== 'account-id' || !state.active || tokenHash !== state.tokenHash) return false;
      state.active = false;
      state.passwordHash = passwordHash;
      state.writes += 1;
      return true;
    },
  };
  const sendEmail = async (_email: string, token: string) => { state.rawToken = token; state.sends += 1; };
  return { state, store, sendEmail, service: createPasswordResetService(store, sendEmail) };
}

test('reset email carries a random token; only its hash is stored', async () => {
  const { service, state } = fixture();
  await service.request('  Test@Example.com ');
  assert.equal(state.email, 'test@example.com');
  assert.match(state.rawToken, /^[a-f0-9]{64}$/);
  assert.equal(state.tokenHash, digest(state.rawToken));
  assert.notEqual(state.tokenHash, state.rawToken);
  assert.equal(state.sends, 1);
});

test('confirmation hashes the new password with the bcrypt format used by sign-in', async () => {
  const { service, state } = fixture();
  await service.request('test@example.com');
  await service.confirm(state.rawToken, 'new-password-123');
  assert.equal(await bcrypt.compare('new-password-123', state.passwordHash), true);
  assert.equal(await bcrypt.compare('old-password-123', state.passwordHash), false);
  assert.equal(bcrypt.getRounds(state.passwordHash), 12);
  assert.equal(state.writes, 1);
  await assert.rejects(service.confirm(state.rawToken, 'another-password'), { code: 'INVALID_TOKEN' });
  assert.equal(state.writes, 1);
});

test('unknown accounts and throttled requests finish without sending an email', async () => {
  const { store, state, sendEmail } = fixture();
  store.issue = async () => false;
  await createPasswordResetService(store, sendEmail).request('unknown@example.com');
  assert.equal(state.sends, 0);
});

test('invalid email payloads cannot issue reset tokens', async () => {
  const { service, state } = fixture();
  for (const value of [undefined, null, {}, 123, '', 'missing-at', 'x@y', 'x@y.com\nBcc: victim@example.com']) {
    await assert.rejects(service.request(value), { code: 'VALIDATION_ERROR' });
  }
  assert.equal(state.tokenHash, '');
});

test('missing, altered, expired and used links cannot change a password', async () => {
  const { service, state } = fixture();
  await service.request('test@example.com');
  for (const token of [null, {}, '', 'fake', '0'.repeat(64)]) {
    await assert.rejects(service.confirm(token, 'valid-password'), { code: 'INVALID_TOKEN' });
  }
  state.active = false; // Store rejects expired/consumed tokens.
  await assert.rejects(service.confirm(state.rawToken, 'valid-password'), { code: 'INVALID_TOKEN' });
  assert.equal(state.writes, 0);
});

test('concurrent confirmation attempts allow only one password write', async () => {
  const { service, state } = fixture();
  await service.request('test@example.com');
  const results = await Promise.allSettled([
    service.confirm(state.rawToken, 'first-password'),
    service.confirm(state.rawToken, 'second-password'),
  ]);
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
  assert.equal(state.writes, 1);
});

test('invalid and bcrypt-truncated passwords leave the token usable', async () => {
  const { service, state } = fixture();
  await service.request('test@example.com');
  for (const password of [null, 12345678, 'short', 'a'.repeat(73), '😀'.repeat(19)]) {
    await assert.rejects(service.confirm(state.rawToken, password), { code: 'VALIDATION_ERROR' });
  }
  assert.equal(state.active, true);
  assert.equal(state.writes, 0);
});

test('SMTP failure invalidates the unsent token and reports an actionable error', async t => {
  t.mock.method(console, 'error', () => {});
  const { store, state } = fixture();
  const service = createPasswordResetService(store, async () => { throw Object.assign(new Error('SES rejected delivery'), { code: 'EMESSAGE', responseCode: 554 }); });
  await assert.rejects(service.request('test@example.com'), (error: PasswordResetError) => {
    assert.equal(error.status, 503);
    assert.equal(error.code, 'EMAIL_DELIVERY_FAILED');
    return true;
  });
  assert.equal(state.active, false);
});

test('database failures propagate instead of reporting a successful email request', async () => {
  const { store, sendEmail, state } = fixture();
  store.issue = async () => { throw new Error('Database unavailable'); };
  await assert.rejects(createPasswordResetService(store, sendEmail).request('test@example.com'), /Database unavailable/);
  assert.equal(state.sends, 0);
});

test('database adapter distinguishes a consumed token from a database outage', async () => {
  let error: unknown = { message: 'INVALID_RESET_TOKEN' };
  const store = createPasswordResetStore({ rpc: async () => ({ error }) });
  assert.equal(await store.complete('id', 'hash', 'password-hash'), false);
  error = new Error('Database unavailable');
  await assert.rejects(store.complete('id', 'hash', 'password-hash'), /Database unavailable/);
});
