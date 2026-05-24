import nodemailer, { type Transporter } from 'nodemailer';
import { APP_URL, APP_NAME, SUPPORT_EMAIL } from './config';

const FROM_NAME = APP_NAME;
const FROM_EMAIL = process.env.SMTP_FROM ?? process.env.SMTP_USER ?? SUPPORT_EMAIL;

let _transport: Transporter | null = null;

function getTransport(): Transporter {
  if (_transport) return _transport;
  _transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_PORT === '465',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return _transport;
}

function baseTemplate(content: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>SLbooking</title>
</head>
<body style="margin:0;padding:0;background-color:#f0fdf4;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f0fdf4;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#10b981 0%,#059669 100%);border-radius:16px 16px 0 0;padding:32px 40px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:800;letter-spacing:-0.5px;">SLbooking</h1>
              <p style="margin:6px 0 0;color:rgba(255,255,255,0.85);font-size:13px;letter-spacing:0.5px;">Connect · Rent · Buy · Sell</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background:#ffffff;padding:40px;border-left:1px solid #d1fae5;border-right:1px solid #d1fae5;">
              ${content}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f0fdf4;border:1px solid #d1fae5;border-top:none;border-radius:0 0 16px 16px;padding:24px 40px;text-align:center;">
              <p style="margin:0 0 8px;color:#6b7280;font-size:12px;">
                This email was sent by <strong>SLbooking</strong> &mdash; Sri Lanka's trusted marketplace.
              </p>
              <p style="margin:0;color:#9ca3af;font-size:11px;">
                &copy; ${new Date().getFullYear()} SLbooking. All rights reserved.
                &nbsp;&bull;&nbsp;
                <a href="${APP_URL}" style="color:#10b981;text-decoration:none;">Visit Website</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function ctaButton(label: string, url: string): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0;">
    <tr>
      <td align="center">
        <a href="${url}"
           style="display:inline-block;background:linear-gradient(135deg,#10b981,#059669);color:#ffffff;
                  text-decoration:none;font-size:16px;font-weight:700;padding:14px 36px;
                  border-radius:12px;letter-spacing:0.3px;">
          ${label}
        </a>
      </td>
    </tr>
  </table>`;
}

function divider(): string {
  return `<hr style="border:none;border-top:1px solid #d1fae5;margin:28px 0;" />`;
}

// ─── Password Reset ───────────────────────────────────────────────────────────

export async function sendPasswordResetEmail(to: string, resetToken: string): Promise<void> {
  const resetUrl = `${APP_URL}/reset-password?token=${resetToken}`;

  const body = `
    <h2 style="margin:0 0 8px;color:#111827;font-size:22px;font-weight:700;">Reset Your Password</h2>
    <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.6;">
      We received a request to reset the password for your SLbooking account.
      Click the button below to choose a new password.
    </p>

    ${ctaButton('Reset My Password', resetUrl)}

    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0fdf4;border:1px solid #a7f3d0;border-radius:10px;padding:16px 20px;margin:0 0 24px;">
      <tr>
        <td>
          <p style="margin:0;color:#065f46;font-size:13px;line-height:1.6;">
            <strong>⏱ This link expires in 1 hour.</strong><br/>
            If the button doesn't work, copy and paste this link into your browser:<br/>
            <a href="${resetUrl}" style="color:#059669;word-break:break-all;font-size:12px;">${resetUrl}</a>
          </p>
        </td>
      </tr>
    </table>

    ${divider()}

    <p style="margin:0;color:#9ca3af;font-size:13px;line-height:1.6;">
      <strong>Didn't request this?</strong> You can safely ignore this email &mdash; your password will not change.
      If you're concerned about your account security, please
      <a href="${APP_URL}/support" style="color:#10b981;text-decoration:none;">contact our support team</a>.
    </p>
  `;

  await getTransport().sendMail({
    from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
    to,
    subject: 'Reset your SLbooking password',
    html: baseTemplate(body),
  });
}

// ─── Welcome ─────────────────────────────────────────────────────────────────

export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  const body = `
    <h2 style="margin:0 0 8px;color:#111827;font-size:22px;font-weight:700;">Welcome to SLbooking, ${name}! 🎉</h2>
    <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.6;">
      Your account has been created successfully. You're now part of Sri Lanka's fastest-growing
      marketplace for rentals, services, land, vehicles, and more.
    </p>

    <!-- Steps -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
      <tr>
        <td style="padding:12px 16px;background:#f9fafb;border-radius:10px;margin-bottom:10px;border-left:4px solid #10b981;">
          <strong style="color:#111827;font-size:14px;">1. Complete your profile</strong><br/>
          <span style="color:#6b7280;font-size:13px;">Add your location, bio, and avatar to build trust with buyers.</span>
        </td>
      </tr>
      <tr><td style="height:8px;"></td></tr>
      <tr>
        <td style="padding:12px 16px;background:#f9fafb;border-radius:10px;border-left:4px solid #10b981;">
          <strong style="color:#111827;font-size:14px;">2. Browse listings</strong><br/>
          <span style="color:#6b7280;font-size:13px;">Explore rentals, lifestyle services, tutoring, vehicles &amp; land.</span>
        </td>
      </tr>
      <tr><td style="height:8px;"></td></tr>
      <tr>
        <td style="padding:12px 16px;background:#f9fafb;border-radius:10px;border-left:4px solid #10b981;">
          <strong style="color:#111827;font-size:14px;">3. Post your first ad</strong><br/>
          <span style="color:#6b7280;font-size:13px;">Reach thousands of local buyers and renters across Sri Lanka.</span>
        </td>
      </tr>
    </table>

    ${ctaButton('Explore SLbooking', APP_URL)}

    ${divider()}

    <p style="margin:0;color:#9ca3af;font-size:13px;line-height:1.6;">
      Need help getting started? Visit our
      <a href="${APP_URL}/faqs" style="color:#10b981;text-decoration:none;">FAQs</a> or
      <a href="${APP_URL}/support" style="color:#10b981;text-decoration:none;">contact support</a>.
      We're happy to help.
    </p>
  `;

  await getTransport().sendMail({
    from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
    to,
    subject: `Welcome to SLbooking, ${name}!`,
    html: baseTemplate(body),
  });
}
