# Progress

Last updated: 2026-06-29

---

## Done

- [x] `WHAT_IS_THIS.md` — project spec and source of truth
- [x] `PROGRESS.md` — this file

### 1. Project Scaffold ✅
- [x] `package.json` — Next.js 15, React 19, Supabase SSR, date-fns, Tailwind v4
- [x] `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`
- [x] `.env.local.example` — all five env vars documented
- [x] `.gitignore`
- [x] `src/app/layout.tsx` — root layout, Geist font
- [x] `src/app/globals.css` — Tailwind v4, CSS custom properties, dark mode

### 2. Database ✅
- [x] `supabase/schema.sql` — four tables: `clinics`, `doctors`, `availability_slots`, `bookings`
- [x] Seed data — Dental (2 doctors) + Aesthetic (3 doctors), each with `photo_url` and `bio`
- [x] Row Level Security policies
- [x] `bookable_slots` view

### 3. Supabase Client Layer ✅
- [x] `src/lib/supabase/client.ts` — browser client
- [x] `src/lib/supabase/server.ts` — server client (cookie-based)
- [x] `src/lib/supabase/admin.ts` — service-role client (bypasses RLS)
- [x] `src/lib/supabase/middleware.ts` — session refresh + `/patient/*` route guard

### 4. Shared Utilities ✅
- [x] `src/lib/types.ts` — `Clinic`, `Doctor` (with `bio`, `photo_url`), `AvailabilitySlot`, `Booking`
- [x] `src/lib/time.ts` — `formatTime()`, `hourlySlots()`, `slotEndTime()`, default hours
- [x] `src/lib/clinics.ts` — `CLINIC_SLUGS`, `isClinicSlug()` type guard (single source of truth)

### 5. Middleware ✅
- [x] `src/middleware.ts` — session refresh, `/patient/*` route guard

### 6. Shared Components ✅
- [x] `src/components/Header.tsx` — brand bar, title, subtitle, back link
- [x] `src/components/ClinicCard.tsx` — clinic nav tile with accent colour prop
- [x] `src/components/DoctorCard.tsx` — photo, name, specialty, bio excerpt
- [x] `src/components/Calendar.tsx` — month grid, single/multi select, highlighted dates, available-only mode

### 7. Auth ✅
- [x] `src/components/AuthButtons.tsx` — `GoogleSignInButton`, `SignOutButton`
- [x] `src/app/auth/callback/route.ts` — OAuth code exchange
- [x] `src/app/api/auth/signout/route.ts` — server-side sign out
- [x] `src/components/AdminLoginForm.tsx` — password form + logout button
- [x] `src/app/api/admin/login/route.ts` — POST validates password + sets cookie, DELETE clears it

### 8. Patient Flow ✅
- [x] `src/app/page.tsx` — landing page, Google sign-in, portal tiles, `?login=required` banner
- [x] `src/app/patient/page.tsx` — clinic list
- [x] `src/app/patient/[clinic]/page.tsx` — doctor list with photos and bios
- [x] `src/app/patient/[clinic]/[doctorId]/page.tsx` — doctor header + booking calendar
- [x] `src/app/api/slots/route.ts` — GET available slots + booked slot IDs for a doctor/month
- [x] `src/app/api/bookings/route.ts` — POST create booking, duplicate guard via DB unique constraint
- [x] `src/components/PatientBookingCalendar.tsx` — date picker → time picker → book, optimistic UI

### 9. Admin Flow ✅
- [x] `src/app/admin/page.tsx` — login form or dashboard based on cookie
- [x] `src/app/admin/[clinic]/page.tsx` — doctor list for admin
- [x] `src/app/admin/[clinic]/[doctorId]/page.tsx` — availability management page
- [x] `src/app/api/admin/slots/route.ts` — GET/POST/PUT slot management (service-role)
- [x] `src/components/AdminDashboard.tsx` — clinic card grid
- [x] `src/components/AdminAvailabilityCalendar.tsx` — two-step wizard: pick dates → pick hours → save

---

## To Do Next

### Setup (before first run)
- [ ] Create a new Supabase project at [supabase.com](https://supabase.com)
- [ ] Run `supabase/schema.sql` in the Supabase SQL Editor
- [ ] Enable Google Auth in Supabase (Authentication → Providers → Google)
- [ ] Set up Google OAuth credentials in Google Cloud Console
- [ ] Copy `.env.local.example` to `.env.local` and fill in all five values
- [ ] Set Node to v20 (`nvm use 20`) and run `npm install`
- [ ] Run `npm run dev` and verify the app loads at `http://localhost:3000`

### Deployment
- [ ] Create a new Vercel project linked to the GitHub repo
- [ ] Add all env vars to Vercel project settings
- [ ] Update `NEXT_PUBLIC_SITE_URL` to the production Vercel URL
- [ ] Add the Vercel URL to Supabase Auth → URL Configuration → Redirect URLs
- [ ] Push to main and confirm Vercel deploys cleanly

---

## Known Issues (carry-forward from previous version)

- [ ] **Booking race condition** — check-then-insert has no transaction; the DB unique constraint on `slot_id` is the final safety net, which does catch it, but returns a 500 instead of a clean 409 without the `error.code === "23505"` guard (which is already in place). Acceptable for now.
- [ ] **Clinic slugs hardcoded** — `dental` and `aesthetic` live in `src/lib/clinics.ts`. Adding a third clinic still requires a code change. Acceptable for now.
- [ ] **No booking cancellation** — patients can book but not cancel or reschedule.
- [ ] **No patient dashboard** — no "my appointments" view after booking.
- [ ] **Admin auth is a shared password** — no user identity, no audit trail.

---

## How to Update This File

Check off items as they're done. Move completed sections under **Done** with a date. Add new items to **To Do Next** as the scope grows.
