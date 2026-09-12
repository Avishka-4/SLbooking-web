import assert from 'node:assert/strict';
import { test } from 'node:test';
import nodemailer from 'nodemailer';

test('all application emails use the branded sender, independent of the SES SMTP username', async () => {
  process.env.SMTP_HOST = 'email-smtp.ap-south-1.amazonaws.com';
  process.env.SMTP_PORT = '587';
  process.env.SMTP_USER = 'SES_SMTP_USERNAME';
  process.env.SMTP_PASS = 'test-only';
  delete process.env.SMTP_FROM;
  delete process.env.NEXT_PUBLIC_SUPPORT_EMAIL;

  const sent: any[] = [];
  const original = nodemailer.createTransport;
  let transportOptions: any;
  nodemailer.createTransport = ((options: unknown) => {
    transportOptions = options;
    return { sendMail: async (message: unknown) => { sent.push(message); } };
  }) as unknown as typeof nodemailer.createTransport;
  try {
    const mail = await import('../src/app/lib/mailer');
    const to = 'test@example.com';
    const payment = { ref: 'TEST', amount: 100, listing: 'Test listing', packageName: 'Monthly', date: '2026-09-13' };
    await mail.sendVerificationEmail(to, 'Test User', '123456');
    await mail.sendPasswordResetEmail(to, 'test-token');
    await mail.sendWelcomeEmail(to, 'Test User');
    await mail.sendPaymentApprovedEmail(to, 'Test User', payment);
    await mail.sendPaymentRejectedEmail(to, 'Test User', payment);
    await mail.sendListingExpiryReminderEmail(to, 'Test User', {
      listingTitle: 'Test listing', expiresAt: new Date('2026-09-15T00:00:00Z'), hoursLeft: 48,
    });
    assert.equal(sent.length, 6);
    for (const message of sent) {
      assert.deepEqual(message.from, { name: 'SLbooking', address: 'contact@slbooking.lk' });
      assert.equal(message.replyTo, 'contact@slbooking.lk');
      assert.equal(message.to, to);
    }
    assert.equal(transportOptions.requireTLS, true);
    assert.equal(transportOptions.auth.user, 'SES_SMTP_USERNAME');
  } finally {
    nodemailer.createTransport = original;
  }
});
