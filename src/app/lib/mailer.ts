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

// ─── Layout Primitives ────────────────────────────────────────────────────────

function baseTemplate(iconEmoji: string, content: string, previewText = ''): string {
  const year = new Date().getFullYear();
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <meta http-equiv="X-UA-Compatible" content="IE=edge"/>
  <title>${APP_NAME}</title>
</head>
<body style="margin:0;padding:0;background-color:#ecfdf5;font-family:'Segoe UI',-apple-system,BlinkMacSystemFont,Arial,sans-serif;">
  ${previewText ? `<div style="display:none;max-height:0;overflow:hidden;">${previewText}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>` : ''}

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#ecfdf5;padding:36px 16px 52px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- ── HEADER ── -->
          <tr>
            <td style="background:linear-gradient(140deg,#059669 0%,#10b981 55%,#34d399 100%);border-radius:20px 20px 0 0;padding:0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:32px 40px 28px;text-align:center;">

                    <!-- Icon badge -->
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 16px;">
                      <tr>
                        <td style="width:56px;height:56px;background:rgba(255,255,255,0.20);border-radius:18px;text-align:center;vertical-align:middle;font-size:26px;line-height:56px;">
                          ${iconEmoji}
                        </td>
                      </tr>
                    </table>

                    <!-- Logo wordmark -->
                    <h1 style="margin:0 0 4px;color:#ffffff;font-size:28px;font-weight:800;letter-spacing:-0.5px;">${APP_NAME}</h1>
                    <p style="margin:0;color:rgba(255,255,255,0.78);font-size:12px;letter-spacing:1.4px;text-transform:uppercase;font-weight:500;">Sri Lanka&rsquo;s Trusted Marketplace</p>

                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- ── BODY ── -->
          <tr>
            <td style="background:#ffffff;border-left:1px solid #d1fae5;border-right:1px solid #d1fae5;padding:40px 40px 36px;">
              ${content}
            </td>
          </tr>

          <!-- ── FOOTER ── -->
          <tr>
            <td style="background:#f9fafb;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 20px 20px;padding:22px 40px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="text-align:center;">

                    <!-- Nav links -->
                    <p style="margin:0 0 12px;">
                      <a href="${APP_URL}" style="color:#10b981;text-decoration:none;font-size:12px;font-weight:600;margin:0 10px;">Website</a>
                      <span style="color:#d1d5db;font-size:12px;">&bull;</span>
                      <a href="${APP_URL}/faqs" style="color:#10b981;text-decoration:none;font-size:12px;font-weight:600;margin:0 10px;">FAQs</a>
                      <span style="color:#d1d5db;font-size:12px;">&bull;</span>
                      <a href="${APP_URL}/support" style="color:#10b981;text-decoration:none;font-size:12px;font-weight:600;margin:0 10px;">Support</a>
                    </p>

                    <p style="margin:0 0 8px;color:#6b7280;font-size:12px;line-height:1.6;">
                      This email was sent by <strong style="color:#374151;">${APP_NAME}</strong> &mdash; your local marketplace for rentals, services, land, vehicles &amp; more.
                    </p>
                    <p style="margin:0;color:#9ca3af;font-size:11px;">
                      &copy; ${year} ${APP_NAME}. All rights reserved. &middot; Colombo, Sri Lanka &#127473;&#127472;
                    </p>

                  </td>
                </tr>
              </table>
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
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0 0;">
    <tr>
      <td align="center">
        <a href="${url}"
           style="display:inline-block;background:linear-gradient(135deg,#10b981 0%,#059669 100%);color:#ffffff;
                  text-decoration:none;font-size:16px;font-weight:700;padding:15px 44px;
                  border-radius:14px;letter-spacing:0.3px;">
          ${label}
        </a>
      </td>
    </tr>
  </table>`;
}

function divider(): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0;">
    <tr><td style="border-top:1px solid #e5e7eb;font-size:0;line-height:0;">&nbsp;</td></tr>
  </table>`;
}

function infoBox(html: string, style: 'blue' | 'amber' | 'green'): string {
  const map = {
    blue:  { bg: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8' },
    amber: { bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
    green: { bg: '#ecfdf5', border: '#a7f3d0', text: '#065f46' },
  };
  const c = map[style];
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${c.bg};border:1px solid ${c.border};border-radius:12px;margin:24px 0 0;">
    <tr>
      <td style="padding:14px 18px;color:${c.text};font-size:13px;line-height:1.65;">
        ${html}
      </td>
    </tr>
  </table>`;
}

// ─── OTP digit row ────────────────────────────────────────────────────────────

function otpDisplay(code: string): string {
  const cells = code.split('').map((digit, i) => {
    const spacer = i === 2
      ? '<td style="width:18px;"></td>'
      : i < 5 ? '<td style="width:9px;"></td>' : '';
    return `<td style="width:52px;height:66px;background:#ecfdf5;border:2.5px solid #10b981;border-radius:14px;text-align:center;vertical-align:middle;font-family:'Courier New',Courier,monospace;font-size:32px;font-weight:800;color:#065f46;">${digit}</td>${spacer}`;
  }).join('');

  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 8px;">
    <tr>${cells}</tr>
  </table>
  <p style="text-align:center;color:#9ca3af;font-size:12px;margin:0;">Your one-time verification code</p>`;
}

// ─── Email Functions ──────────────────────────────────────────────────────────

export async function sendVerificationEmail(to: string, name: string, otp: string): Promise<void> {
  const verifyUrl = `${APP_URL}/verify-email`;
  const firstName = name.split(' ')[0];

  const body = `
    <h2 style="margin:0 0 6px;color:#111827;font-size:23px;font-weight:800;">Hey ${firstName}, confirm it&rsquo;s you!</h2>
    <p style="margin:0 0 32px;color:#6b7280;font-size:15px;line-height:1.65;">
      Thanks for joining <strong style="color:#059669;">${APP_NAME}</strong>. Enter the code below on the verification page to activate your account:
    </p>

    ${otpDisplay(otp)}

    ${infoBox(`<strong>&#9200; This code expires in 15&nbsp;minutes.</strong><br/>
      Go to <a href="${verifyUrl}" style="color:#1d4ed8;font-weight:600;text-decoration:underline;">the verification page</a> and enter the code above. If it expires, you can request a fresh code from there.`, 'blue')}

    ${ctaButton('Go to Verification Page', verifyUrl)}

    ${divider()}

    <p style="margin:0;color:#9ca3af;font-size:13px;line-height:1.65;">
      <strong style="color:#6b7280;">Didn&rsquo;t create an account?</strong>
      You can safely ignore this email &mdash; no account will be activated without the verification step.
    </p>
  `;

  await getTransport().sendMail({
    from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
    to,
    subject: `${otp} is your ${APP_NAME} verification code`,
    html: baseTemplate('&#128231;', body, `Your ${APP_NAME} verification code is ${otp}. Enter it to activate your account.`),
  });
}

// ─── Password Reset ───────────────────────────────────────────────────────────

export async function sendPasswordResetEmail(to: string, resetToken: string): Promise<void> {
  const resetUrl = `${APP_URL}/reset-password?token=${resetToken}`;

  const body = `
    <h2 style="margin:0 0 6px;color:#111827;font-size:23px;font-weight:800;">Reset Your Password</h2>
    <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.65;">
      We received a request to reset the password for your <strong style="color:#059669;">${APP_NAME}</strong> account.
      Click the button below to choose a new password.
    </p>

    ${ctaButton('&#128274; Reset My Password', resetUrl)}

    ${infoBox(`<strong>&#9200; This link expires in 1&nbsp;hour.</strong><br/>
      If the button above doesn&rsquo;t work, copy and paste this link into your browser:<br/>
      <a href="${resetUrl}" style="color:#1d4ed8;font-size:12px;word-break:break-all;text-decoration:underline;">${resetUrl}</a>`, 'amber')}

    ${divider()}

    <p style="margin:0;color:#9ca3af;font-size:13px;line-height:1.65;">
      <strong style="color:#6b7280;">Didn&rsquo;t request this?</strong>
      You can safely ignore this email &mdash; your password will not change.
      If you&rsquo;re concerned about your account security,
      <a href="${APP_URL}/support" style="color:#10b981;text-decoration:none;font-weight:600;">contact our support team</a>.
    </p>
  `;

  await getTransport().sendMail({
    from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
    to,
    subject: `Reset your ${APP_NAME} password`,
    html: baseTemplate('&#128274;', body, 'Someone requested a password reset for your SLbooking account. Open to reset it.'),
  });
}

// ─── Welcome ──────────────────────────────────────────────────────────────────

export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  const firstName = name.split(' ')[0];

  const steps: [string, string, string, string][] = [
    ['1', '&#128203;', 'Complete your profile', 'Add your location, bio, and avatar to build trust with buyers and renters.'],
    ['2', '&#128269;', 'Browse listings', 'Explore rentals, lifestyle services, tutoring, vehicles &amp; land across Sri Lanka.'],
    ['3', '&#128226;', 'Post your first ad', 'Reach thousands of local buyers &mdash; your first listing takes just minutes.'],
  ];

  const stepRows = steps.map(([num, icon, title, desc]) => `
    <tr>
      <td style="padding-bottom:10px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border-radius:12px;border-left:4px solid #10b981;">
          <tr>
            <td style="width:52px;text-align:center;vertical-align:top;padding:14px 0 14px 14px;font-size:22px;line-height:1;">${icon}</td>
            <td style="padding:14px 16px 14px 10px;vertical-align:top;">
              <p style="margin:0 0 3px;color:#111827;font-size:14px;font-weight:700;">${num}. ${title}</p>
              <p style="margin:0;color:#6b7280;font-size:13px;line-height:1.55;">${desc}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>`).join('');

  const body = `
    <h2 style="margin:0 0 6px;color:#111827;font-size:23px;font-weight:800;">Welcome aboard, ${firstName}! &#127881;</h2>
    <p style="margin:0 0 28px;color:#6b7280;font-size:15px;line-height:1.65;">
      Your email is verified and your account is ready. You&rsquo;re now part of Sri Lanka&rsquo;s fastest-growing marketplace for rentals, services, land, vehicles, and more.
    </p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 4px;">
      ${stepRows}
    </table>

    ${ctaButton('&#127968; Explore SLbooking', APP_URL)}

    ${divider()}

    <p style="margin:0;color:#9ca3af;font-size:13px;line-height:1.65;">
      Need help getting started? Visit our
      <a href="${APP_URL}/faqs" style="color:#10b981;text-decoration:none;font-weight:600;">FAQs</a>
      or <a href="${APP_URL}/support" style="color:#10b981;text-decoration:none;font-weight:600;">contact support</a> &mdash;
      we&rsquo;re happy to help.
    </p>
  `;

  await getTransport().sendMail({
    from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
    to,
    subject: `Welcome to ${APP_NAME}, ${firstName}!`,
    html: baseTemplate('&#127968;', body, `Your account is live! Start exploring SLbooking — Sri Lanka's trusted marketplace.`),
  });
}
