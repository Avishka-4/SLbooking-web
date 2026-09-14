# Listing locations and SLbooking email setup

## Release order

1. In the Supabase SQL Editor, run `migrations/018_listing_google_maps.sql` after the earlier migrations through 017. It adds the pin URL and exposes it in the listing view. Existing listings are preserved.
2. Run `migrations/019_password_reset.sql` and configure the email settings below in hosting. See [password recovery setup](password-reset-setup.md).
3. Deploy the updated application. Environment changes require a new deployment.
4. Check creation and editing in Repair, Lifestyle, Business, and Land, including admin creation. A Google Maps shared pin is required. Open a saved listing and confirm that both location buttons open that pin without showing the URL as text. Older listings retain address search until edited to add a pin.

## Use Amazon SES for email

The app uses Nodemailer SMTP for password recovery, verification codes, welcome messages, payment decisions, and listing expiry reminders. The sender should be **SLbooking <contact@slbooking.lk>**. Password recovery updates the same `public.users` password record used by the application's sign-in page.

Use **Amazon Simple Email Service (SES)** for these messages. SNS topic emails are subscription notifications and do not support a customized email body for this use case. See [AWS SNS email limitations](https://docs.aws.amazon.com/sns/latest/dg/sns-email-notifications.html).

1. In the SES region you use for sending, verify `slbooking.lk` (recommended) or `contact@slbooking.lk`. For a domain identity, add the DNS verification/DKIM records supplied by SES and wait until the identity is verified. See [SES verified identities](https://docs.aws.amazon.com/ses/latest/dg/verify-addresses-and-domains.html).
2. If SES is in the sandbox, request production access in that region to email unverified customer addresses. See [SES production access](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html).
3. Open SES **SMTP settings** and copy the SMTP endpoint. Create SMTP credentials for that same region. The SMTP password is different from an AWS secret access key and from the mailbox password. See [SES SMTP credentials](https://docs.aws.amazon.com/ses/latest/dg/smtp-credentials.html).

Set these variables in the hosting environment, substituting the endpoint and credentials from SES:

```dotenv
NEXT_PUBLIC_SUPPORT_EMAIL=contact@slbooking.lk
SMTP_FROM=contact@slbooking.lk
SMTP_HOST=<SMTP endpoint from SES in your verified region>
SMTP_PORT=587
SMTP_USER=<SES SMTP username>
SMTP_PASS=<SES SMTP password>
```

`SMTP_FROM` is the plain email address; the application adds the SLbooking display name. Port 587 uses STARTTLS; port 465 uses implicit TLS. Replies go to the configured support email. Keep SMTP credentials in hosting secrets or untracked local environment files.

The existing local environment files used Mailtrap/Gmail rather than SES. Their sender/contact values are updated, but their transport credentials are preserved. Replace the SMTP host, username, and password together with your SES values before expecting live SES delivery. Updating the sender alone does not authorize Gmail or another provider to send as this domain.

## Other Supabase Auth emails (optional)

In the Supabase project dashboard, open **Authentication → Email → SMTP Settings** (Custom SMTP), enable it, and configure:

| Setting | Value |
| --- | --- |
| Sender email | `contact@slbooking.lk` |
| Sender name | `SLbooking` |
| Host | Same SES SMTP endpoint as hosting |
| Port | `587` |
| Username | SES SMTP username |
| Password | SES SMTP password |

Save these settings if you use other Supabase-generated Auth emails. Supabase does not read the Next.js `SMTP_*` environment variables. SLbooking's fixed forgot-password flow uses the application SMTP settings above and does not depend on this dashboard setting. See [Supabase custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp).

## Delivery checks after configuration

Use a test account you control to request password recovery, request a verification code, and exercise the notification flows. Inspect the received From and Reply-To headers and check delivery outside your verified domain after SES production access is approved. Configuration checks here do not prove live inbox delivery; AWS, hosting, DNS, and Supabase dashboard changes must be completed in the respective accounts.
