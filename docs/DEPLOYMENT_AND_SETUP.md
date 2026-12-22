# Pylo — Complete Free-Tier Setup & Deployment Guide

Follow these 4 steps to connect Pylo to a live **Supabase Postgres database**, **6-digit Email OTP + Custom SMTP**, **Cloudflare Turnstile CAPTCHA**, and **Vercel Hosting** on a **$0 free tier**.

---

## Step 1: Database & Row Level Security (Supabase Free Tier)

1. Go to [https://supabase.com](https://supabase.com) and create a free project (select a nearby region such as **Singapore** or **Mumbai** for fast Pakistan latency).
2. Open **SQL Editor** in the Supabase Dashboard.
3. Paste the entire contents of `supabase/migrations/001_initial_schema.sql` and click **Run**.
   - This creates all 13 tables (`parents`, `child_profiles`, `consents`, `worlds`, `modules`, `lessons`, `exercises`, `content_versions`, `attempts`, `progress`, `streaks`, `rewards`, `audit_log`) with **Row Level Security (RLS)** enabled on every table and cascading deletes on `child_profiles`.
4. Go to **Project Settings → API** and copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY` *(server-only! Never prefix with `NEXT_PUBLIC_`)*

---

## Step 2: Authentication (6-Digit Email OTP + Custom SMTP + Admin MFA)

1. In Supabase Dashboard → **Authentication → Providers → Email**:
   - Enable **Email** provider.
   - Set **Email OTP Expiration** to `600` seconds (10 minutes).
2. In **Authentication → Email Templates → Magic Link**:
   - Paste the contents of `supabase/templates/otp_email.html` so Supabase sends the 6-digit `{{ .Token }}` code instead of only a link.
3. **Custom SMTP (Free Tier — e.g., Brevo 300 emails/day or Resend 3,000 emails/month):**
   - Sign up for a free SMTP account and verify your sending domain (add the provider's **SPF** TXT record, **DKIM** CNAME/TXT records, and `_dmarc` TXT record `v=DMARC1; p=quarantine; adkim=s; aspf=s`).
   - In Supabase Dashboard → **Project Settings → Authentication → SMTP Settings**, enable **Custom SMTP** and paste your SMTP host, port, username, password, and sender email.
4. **Admin MFA:**
   - Under **Authentication → Multi-Factor**, enable **TOTP** for admin accounts.
   - Set `PYLO_ADMIN_EMAILS=misbahu094@gmail.com` in your environment variables.

---

## Step 3: CAPTCHA (Cloudflare Turnstile Free Tier)

1. Go to [https://dash.cloudflare.com](https://dash.cloudflare.com) → **Turnstile → Add Widget**.
2. Add your domains (`localhost` and your Vercel domain, e.g., `pylo.vercel.app`).
3. Copy:
   - Site Key → `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
   - Secret Key → `TURNSTILE_SECRET_KEY` *(server-only)*

---

## Step 4: Deployment (Vercel Hobby — Free for Non-Commercial Use)

1. Go to [https://vercel.com](https://vercel.com) → **Add New → Project** and import **`https://github.com/misbah-ullah01/pylo`**.
2. Framework preset: **Next.js** (auto-detected).
3. Under **Environment Variables**, add all variables from `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(Production/Preview only)*
   - `TURNSTILE_SECRET_KEY`
   - `PYLO_SESSION_SECRET` *(generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) *
   - `PYLO_ADMIN_EMAILS=misbahu094@gmail.com`
4. Click **Deploy**.
5. After deploy, verify:
   - Visit `/studio` and confirm `Python 3.12.7 Ready` appears (verifies COOP/COEP headers on Vercel).
   - Test `/signup` with a real email and confirm the 6-digit OTP arrives cleanly.
   - Sign in with `misbahu094@gmail.com` and visit `/admin` to inspect all modules and the audit log.
