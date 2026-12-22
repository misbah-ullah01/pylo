# Supabase Auth, Custom SMTP & DNS Setup (Phase 3)

## 1. Supabase Auth Settings (Free Tier)

1. In Supabase Dashboard → **Authentication → Providers → Email**:
   - Enable **Email** provider.
   - Set **Email OTP Expiration** to `600` seconds (10 minutes).
   - Enable **MFA (TOTP)** for Admin accounts under **Authentication → Multi-Factor**.
2. Under **Authentication → Email Templates → Magic Link**:
   - Paste the contents of `supabase/templates/otp_email.html` so Supabase sends the 6-digit `{{ .Token }}` code instead of only a link.
3. Run `supabase/migrations/001_initial_schema.sql` in the SQL Editor to create all tables and enable RLS on every table.

## 2. Custom SMTP with SPF, DKIM, and DMARC

Configure a free-tier custom SMTP provider (e.g., Brevo or Resend) under **Project Settings → Authentication → SMTP Settings** so emails are not throttled by Supabase's built-in 2/hour limit.

Add these DNS records for your sending domain (e.g., `pylo.pk` or `mail.pylo.pk`):
- **SPF (TXT):** `v=spf1 include:<smtp-provider-spf> ~all`
- **DKIM (CNAME/TXT):** Provided by your SMTP provider dashboard.
- **DMARC (TXT at `_dmarc.<domain>`):** `v=DMARC1; p=quarantine; rua=mailto:dmarc@<domain>; adkim=s; aspf=s`

## 3. Environment Variables

Copy `.env.example` to `.env.local` (and add to Vercel Project Settings). **Never** put `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`, or `PYLO_SESSION_SECRET` in any `NEXT_PUBLIC_*` variable.
