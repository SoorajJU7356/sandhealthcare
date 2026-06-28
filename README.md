# Sand Health Care

A simple clinic booking web app with a **patient portal** (book consultations) and an **admin portal** (manage doctor availability). Built with Next.js, Supabase, and Google authentication.

## Features

- **Patient side**: Choose Dental or Boobs clinic → pick a doctor → view available dates/times on a calendar → book (Google sign-in required)
- **Admin side**: Choose clinic → pick a doctor → enable/disable hourly slots or bulk-enable date ranges (e.g. July 1–5, 5 PM–9 PM)
- **Shared data**: Slots enabled by admin appear immediately for patients to book

## Setup

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a free account + new project.
2. In **SQL Editor**, run the contents of `supabase/schema.sql` to create tables and seed clinics/doctors.
3. In **Project Settings → API**, copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY` (server only, never expose in browser)

### 2. Enable Google authentication

1. In Supabase: **Authentication → Providers → Google** → Enable.
2. Create OAuth credentials in [Google Cloud Console](https://console.cloud.google.com/apis/credentials):
   - Application type: **Web application**
   - Authorized redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback`
3. Paste Google Client ID and Secret into Supabase Google provider settings.
4. In Supabase **Authentication → URL Configuration**, set:
   - **Site URL**: `http://localhost:3000` (or your production URL)
   - **Redirect URLs**: add `http://localhost:3000/auth/callback`

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
ADMIN_PASSWORD=choose-a-strong-password
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 4. Run the app

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Usage flow

1. **Admin**: Go to `/admin` → sign in with your admin password → pick a clinic → pick a doctor → enable availability (toggle hours or use bulk enable for date ranges).
2. **Patient**: Go to `/patient` → pick a clinic → pick a doctor → select an available date/time → sign in with Google → book.

## Project structure

```
src/
  app/
    patient/          # Patient booking flow
    admin/            # Admin availability management
    api/              # Booking & admin API routes
    auth/callback/    # Google OAuth callback
  components/         # Calendar, cards, auth buttons
  lib/supabase/       # Supabase clients
supabase/schema.sql   # Database schema + seed data
```

## Tech stack

- Next.js 16 (App Router)
- Supabase (PostgreSQL + Auth)
- Tailwind CSS
- date-fns
