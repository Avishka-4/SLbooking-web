# Deploy the password recovery fix

Sign-in and registration use SLbooking's `public.users.password_hash`. The old reset routes called Supabase Auth instead, ignored email-delivery errors, and redirected to a page that could not complete recovery. The fixed flow sends `/reset-password?token=...` through the application's SMTP mailer and updates the password record used by sign-in.

## 1. Database migration

Run `migrations/019_password_reset.sql` in the Supabase SQL Editor before deploying the code. It uses the existing password reset table from migration 001, adds throttling, and replaces the earlier reset function with token validation and an atomic password update. Only the service role may access the reset tokens/functions.

Links expire after one hour. Each successful reset invalidates the account's other reset links and revokes its refresh tokens. Requests are limited to one per minute and five per hour per account. Unknown accounts and throttled requests receive the same generic accepted response. Existing signed access tokens retain their normal expiry.

## 2. SES setup in US East (N. Virginia)

The supplied screenshot shows sandbox status in `us-east-1`. In this region:

1. Under **Identities**, verify `slbooking.lk` or `contact@slbooking.lk` as the sender.
2. For testing while still in the sandbox, also verify the recipient address used by your SLbooking test account. Verifying only the sender is insufficient.
3. For customer delivery, choose **Account dashboard → View Get set up page → Request production access**, select **Transactional**, and provide your website and the information AWS requests. Production access is subject to AWS approval. [AWS sandbox and production access](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html)
4. Under **SMTP settings**, copy the SMTP endpoint and create credentials for this region. Use SES SMTP credentials, not the mailbox password or S3 access credentials. [AWS SMTP credentials](https://docs.aws.amazon.com/ses/latest/dg/smtp-credentials.html)

## 3. Vercel environment variables

Set these in the production project's environment settings:

```dotenv
NEXT_PUBLIC_APP_URL=https://slbooking.lk
NEXT_PUBLIC_SUPPORT_EMAIL=contact@slbooking.lk
SMTP_FROM=contact@slbooking.lk
SMTP_HOST=email-smtp.us-east-1.amazonaws.com
SMTP_PORT=587
SMTP_USER=<SES SMTP username for us-east-1>
SMTP_PASS=<SES SMTP password for us-east-1>
```

Confirm the existing `NEXT_PUBLIC_SUPABASE_URL` and server-only `SUPABASE_SERVICE_ROLE_KEY` point to the project where the migration was run. Use the actual public site URL for `NEXT_PUBLIC_APP_URL`; do not leave it set to localhost. Keep credentials in environment settings, not Git.

Deploy the updated code after saving the variables. A blocked Vercel deployment cannot activate the fix. Any previous Supabase recovery emails should be replaced by a fresh request after deployment. Supabase Custom SMTP is not required for this fixed application reset flow.

## 4. Verify delivery and sign-in

Use an account you control. Request a reset, check inbox/spam for mail from `contact@slbooking.lk`, open the link, and save a new password. Confirm the new password works, the old password fails, and the same reset link cannot be reused. Wait at least one minute between requests.

If the request shows a delivery error, check Vercel logs for `[password-reset] Email delivery failed`. Verify the SES sender, recipient sandbox restrictions, SMTP credentials, and region. An SMTP `554` alone does not identify the exact cause. If it reports `RESET_UNAVAILABLE`, confirm migration 019 and the database settings.

Local regression tests use a simulated token store and mocked SMTP; they do not prove live PostgreSQL migration behavior or delivery through SES. Run them with:

```sh
node --import tsx --test tests/passwordReset.test.ts tests/mailer.test.ts
```
