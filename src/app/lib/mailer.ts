import nodemailer, { type Transporter } from 'nodemailer';
import { APP_URL, APP_NAME, SUPPORT_EMAIL } from './config';

const FROM_NAME = APP_NAME;
const FROM_EMAIL = process.env.SMTP_FROM?.trim() || 'contact@slbooking.lk';

let _transport: Transporter | null = null;

function getTransport(): Transporter {
  if (_transport) return _transport;
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error('Email is not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS using your Amazon SES SMTP settings.');
  }
  _transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_PORT === '465',
    requireTLS: process.env.SMTP_PORT !== '465',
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
    from: { name: FROM_NAME, address: FROM_EMAIL },
    replyTo: SUPPORT_EMAIL,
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
    from: { name: FROM_NAME, address: FROM_EMAIL },
    replyTo: SUPPORT_EMAIL,
    to,
    subject: `Reset your ${APP_NAME} password`,
    html: baseTemplate('&#128274;', body, 'Someone requested a password reset for your SLbooking account. Open to reset it.'),
  });
}

// ─── Payment Approved ─────────────────────────────────────────────────────────

export async function sendPaymentApprovedEmail(
  to: string,
  name: string,
  details: { ref: string; amount: number; listing: string | null; packageName: string | null; date: string },
): Promise<void> {
  const firstName = name.split(' ')[0];
  const subject = `${APP_NAME} · Your payment has been approved ✓`;

  const body = `
    <h2 style="margin:0 0 6px;color:#111827;font-size:23px;font-weight:800;">Payment Approved! 🎉</h2>
    <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.65;">
      Hi ${firstName}, your payment has been verified and your listing is now <strong style="color:#059669;">live</strong> on ${APP_NAME}.
    </p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border-radius:14px;border:1px solid #e5e7eb;margin:0 0 24px;">
      <tr><td style="padding:20px 24px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding-bottom:10px;border-bottom:1px solid #e5e7eb;">
              <p style="margin:0;color:#9ca3af;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">Payment Reference</p>
              <p style="margin:4px 0 0;color:#111827;font-size:15px;font-weight:700;font-family:'Courier New',monospace;">${details.ref}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;">
              <p style="margin:0;color:#9ca3af;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">Amount Paid</p>
              <p style="margin:4px 0 0;color:#059669;font-size:18px;font-weight:800;">Rs ${details.amount.toLocaleString()}</p>
            </td>
          </tr>
          ${details.listing ? `<tr><td style="padding:10px 0;border-bottom:1px solid #e5e7eb;">
            <p style="margin:0;color:#9ca3af;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">Listing</p>
            <p style="margin:4px 0 0;color:#111827;font-size:14px;font-weight:600;">${details.listing}</p>
          </td></tr>` : ''}
          <tr>
            <td style="padding:10px 0 0;">
              <p style="margin:0;color:#9ca3af;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">Date</p>
              <p style="margin:4px 0 0;color:#374151;font-size:13px;">${details.date}</p>
            </td>
          </tr>
        </table>
      </td></tr>
    </table>

    ${infoBox(`<strong>&#127968; Your listing is now live!</strong><br/>
      It will appear in search results and category pages for all users on ${APP_NAME}.
      Log in to view and manage your active listing.`, 'green')}

    ${ctaButton('&#128270; View My Listing', `${APP_URL}/profile`)}

    ${divider()}

    <p style="margin:0;color:#9ca3af;font-size:13px;line-height:1.65;">
      Keep this email as your payment receipt. For any questions,
      <a href="${APP_URL}/support" style="color:#10b981;text-decoration:none;font-weight:600;">contact our support team</a>.
    </p>
  `;

  await getTransport().sendMail({
    from: { name: FROM_NAME, address: FROM_EMAIL },
    replyTo: SUPPORT_EMAIL,
    to,
    subject,
    html: baseTemplate('&#10003;', body, `Your payment of Rs ${details.amount.toLocaleString()} has been approved and your listing is now live.`),
  });
}

// ─── Payment Rejected ─────────────────────────────────────────────────────────

export async function sendPaymentRejectedEmail(
  to: string,
  name: string,
  details: { ref: string; amount: number; listing: string | null; packageName: string | null; date: string; reason?: string },
): Promise<void> {
  const firstName = name.split(' ')[0];
  const subject = `${APP_NAME} · Payment verification failed`;

  const body = `
    <h2 style="margin:0 0 6px;color:#111827;font-size:23px;font-weight:800;">Payment Could Not Be Verified</h2>
    <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.65;">
      Hi ${firstName}, unfortunately we were unable to verify your recent payment on ${APP_NAME}.
      Your listing has not been activated.
    </p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fef2f2;border-radius:14px;border:1px solid #fecaca;margin:0 0 24px;">
      <tr><td style="padding:20px 24px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding-bottom:10px;border-bottom:1px solid #fecaca;">
              <p style="margin:0;color:#9ca3af;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">Payment Reference</p>
              <p style="margin:4px 0 0;color:#111827;font-size:15px;font-weight:700;font-family:'Courier New',monospace;">${details.ref}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #fecaca;">
              <p style="margin:0;color:#9ca3af;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">Amount</p>
              <p style="margin:4px 0 0;color:#dc2626;font-size:18px;font-weight:800;">Rs ${details.amount.toLocaleString()}</p>
            </td>
          </tr>
          ${details.listing ? `<tr><td style="padding:10px 0;border-bottom:1px solid #fecaca;">
            <p style="margin:0;color:#9ca3af;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">Listing</p>
            <p style="margin:4px 0 0;color:#111827;font-size:14px;font-weight:600;">${details.listing}</p>
          </td></tr>` : ''}
          ${details.reason ? `<tr><td style="padding:10px 0;border-bottom:1px solid #fecaca;">
            <p style="margin:0;color:#9ca3af;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">Reason</p>
            <p style="margin:4px 0 0;color:#374151;font-size:13px;">${details.reason}</p>
          </td></tr>` : ''}
          <tr>
            <td style="padding:10px 0 0;">
              <p style="margin:0;color:#9ca3af;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">Date</p>
              <p style="margin:4px 0 0;color:#374151;font-size:13px;">${details.date}</p>
            </td>
          </tr>
        </table>
      </td></tr>
    </table>

    ${infoBox(`<strong>&#128196; What should I do?</strong><br/>
      Please ensure your bank transfer receipt is clear and matches the amount above.
      You can upload a new receipt from your account dashboard and resubmit for verification.`, 'amber')}

    ${ctaButton('&#128196; Resubmit Payment', `${APP_URL}/profile/payments`)}

    ${divider()}

    <p style="margin:0;color:#9ca3af;font-size:13px;line-height:1.65;">
      If you believe this is an error, please
      <a href="${APP_URL}/support" style="color:#10b981;text-decoration:none;font-weight:600;">contact our support team</a>
      with your payment reference and we will resolve it promptly.
    </p>
  `;

  await getTransport().sendMail({
    from: { name: FROM_NAME, address: FROM_EMAIL },
    replyTo: SUPPORT_EMAIL,
    to,
    subject,
    html: baseTemplate('&#10007;', body, `Your payment could not be verified. Please resubmit with a clear receipt.`),
  });
}

// ─── Listing Expiry Reminder ──────────────────────────────────────────────────

export async function sendListingExpiryReminderEmail(
  to: string,
  name: string,
  details: { listingTitle: string; expiresAt: Date; hoursLeft: 72 | 48 | 24 },
): Promise<void> {
  const firstName = name.split(' ')[0];
  const { listingTitle, expiresAt, hoursLeft } = details;

  const urgencyMap = {
    72: { emoji: '🕐', label: '3 days', color: '#d97706', bg: '#fffbeb', border: '#fde68a', textColor: '#92400e', icon: '⏳' },
    48: { emoji: '⚠️', label: '2 days', color: '#ea580c', bg: '#fff7ed', border: '#fed7aa', textColor: '#9a3412', icon: '⚡' },
    24: { emoji: '🔥', label: '24 hours', color: '#dc2626', bg: '#fef2f2', border: '#fecaca', textColor: '#991b1b', icon: '🚨' },
  };
  const u = urgencyMap[hoursLeft];

  const renewUrl = `${APP_URL}/profile/manage-ads`;
  const expiryFormatted = expiresAt.toLocaleString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
  });

  const subject =
    hoursLeft === 24
      ? `🔥 FINAL NOTICE: "${listingTitle}" expires in 24 hours!`
      : hoursLeft === 48
      ? `⚠️ "${listingTitle}" expires in 2 days — renew now`
      : `⏳ "${listingTitle}" expires in 3 days`;

  const body = `
    <h2 style="margin:0 0 6px;color:#111827;font-size:23px;font-weight:800;">
      ${u.emoji} Your listing expires in ${u.label}!
    </h2>
    <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.65;">
      Hi ${firstName}, your listing on <strong style="color:#059669;">${APP_NAME}</strong> is about to expire.
      Renew it now to keep your listing visible to thousands of potential buyers and renters.
    </p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
      style="background:${u.bg};border:2px solid ${u.border};border-radius:16px;margin:0 0 24px;">
      <tr><td style="padding:20px 24px;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
          <span style="font-size:28px;">${u.icon}</span>
          <div>
            <p style="margin:0;color:${u.textColor};font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;">
              Time Remaining
            </p>
            <p style="margin:2px 0 0;color:${u.color};font-size:26px;font-weight:900;line-height:1;">${u.label}</p>
          </div>
        </div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding-bottom:8px;border-bottom:1px solid ${u.border};">
              <p style="margin:0;color:#9ca3af;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">Listing</p>
              <p style="margin:3px 0 0;color:#111827;font-size:15px;font-weight:700;">${listingTitle}</p>
            </td>
          </tr>
          <tr>
            <td style="padding-top:8px;">
              <p style="margin:0;color:#9ca3af;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">Expires At</p>
              <p style="margin:3px 0 0;color:#374151;font-size:13px;">${expiryFormatted}</p>
            </td>
          </tr>
        </table>
      </td></tr>
    </table>

    ${infoBox(`<strong>🔄 What happens when it expires?</strong><br/>
      Your listing will be hidden from search results and no longer visible to buyers or renters.
      Renew now to maintain your visibility and keep receiving enquiries.`, hoursLeft === 24 ? 'amber' : 'blue')}

    ${ctaButton('🔄 Renew My Listing Now', renewUrl)}

    ${divider()}

    <p style="margin:0;color:#9ca3af;font-size:13px;line-height:1.65;">
      Need help? <a href="${APP_URL}/support" style="color:#10b981;text-decoration:none;font-weight:600;">Contact our support team</a>
      and we&rsquo;ll assist you with the renewal process.
    </p>
  `;

  await getTransport().sendMail({
    from: { name: FROM_NAME, address: FROM_EMAIL },
    replyTo: SUPPORT_EMAIL,
    to,
    subject,
    html: baseTemplate(u.emoji, body, `Your listing "${listingTitle}" expires in ${u.label}. Renew now to stay visible.`),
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
    from: { name: FROM_NAME, address: FROM_EMAIL },
    replyTo: SUPPORT_EMAIL,
    to,
    subject: `Welcome to ${APP_NAME}, ${firstName}!`,
    html: baseTemplate('&#127968;', body, `Your account is live! Start exploring SLbooking — Sri Lanka's trusted marketplace.`),
  });
}
