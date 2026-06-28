# What Is Sand Health Care?

A clinic appointment booking web app. Patients pick a clinic, pick a doctor, and book an available time slot. Admins control which time slots exist. That's the whole thing.

It was built for **Sand Health Care**, which has two clinics: **Dental** and **Aesthetic**. Doctors are shown with a photo and a description of what they do. The system is not multi-tenant — clinics and doctors are seeded directly into the database.

---

## Why It Exists

Clinics need a way to let patients self-serve appointments online without phone calls or email chains. Admins need a way to publish doctor availability without touching a database. This app puts a calendar UI on both sides of that problem.

---

## How It Works

There are two portals with completely separate auth systems.

### Patient Side

1. Patient visits the home page and signs in with Google (Supabase OAuth).
2. They pick a clinic → pick a doctor (shown with photo and specialty details) → see a calendar showing only dates with open slots.
3. They click a date, pick a time, and hit "Book Appointment."
4. The slot disappears from the calendar immediately (optimistic UI). Done.

Patient auth is real — Google OAuth through Supabase, JWT session cookies, middleware that guards `/patient/*` routes and bounces unauthenticated users back to the home page.

### Admin Side

1. Admin visits `/admin` and enters a shared password (checked against an env var).
2. A plain cookie (`sandhealth_admin=authenticated`) is set for 24 hours. No user identity, no audit trail.
3. They pick a clinic → pick a doctor → see a calendar.
4. They select one or more dates, then pick a time range (e.g. 9 AM–5 PM), and hit save.
5. The API upserts one `availability_slots` row per hour per date. Those slots are now bookable by patients.

Admin auth is intentionally simple. There is no user account, no role system, no 2FA. It's a password gate.

---

## The Data Model

Four tables in Supabase (Postgres), defined in `supabase/schema.sql`:

| Table | Purpose |
|---|---|
| `clinics` | Two rows: Dental, Aesthetic. Has a `slug` for URL routing. |
| `doctors` | Five rows total. Two dentists, three aesthetic doctors. Each has a `name`, `specialty`, `bio`, and `photo_url`. Linked to `clinics` by `clinic_id`. |
| `availability_slots` | One row per doctor per date per hour. Created by admins. Has an `is_available` flag (soft-delete, not hard-delete). Unique on `(doctor_id, date, start_time)`. |
| `bookings` | One row per appointment. Links a `slot_id` to a `patient_id` (Supabase auth user). Unique on `slot_id` — one booking per slot. |

There's also a Postgres view called `bookable_slots` that filters to available, un-booked slots. Row Level Security is on: patients can only see their own bookings, but clinics, doctors, and slots are publicly readable.

---

## How It's Built

**Stack:** Next.js 15 (App Router), Supabase (Postgres + Auth), Tailwind CSS v4, date-fns. Deployed on Vercel.

**Architecture pattern:** Server Components by default, client components only at the leaf level for interactivity. There are three Supabase client factories:

- **Browser client** (`lib/supabase/client.ts`) — used in `"use client"` components for OAuth flows.
- **Server client** (`lib/supabase/server.ts`) — used in Server Components and API routes, reads cookies for session.
- **Service-role client** (`lib/supabase/admin.ts`) — used in admin API routes only, bypasses Row Level Security.

**Middleware** (`src/middleware.ts`) refreshes the Supabase session on every request and protects `/patient/*` routes.

### File Structure

```
src/
  app/
    page.tsx                          # Landing page with Google sign-in
    patient/                          # Patient flow (clinic → doctor → calendar → book)
    admin/                            # Admin flow (login → clinic → doctor → manage slots)
    api/
      slots/route.ts                  # GET available slots (public, respects RLS)
      bookings/route.ts               # POST create booking (requires Supabase auth)
      admin/login/route.ts            # POST/DELETE admin password auth
      admin/slots/route.ts            # GET/POST/PUT admin slot management (service-role)
      auth/signout/route.ts           # POST sign out
    auth/callback/route.ts            # Google OAuth code exchange
  components/
    Calendar.tsx                      # Shared month-grid calendar (dumb UI)
    PatientBookingCalendar.tsx        # Patient booking flow (fetches slots, posts bookings)
    AdminAvailabilityCalendar.tsx     # Admin slot management (two-step wizard)
    AdminLoginForm.tsx                # Password form + logout button
    AdminDashboard.tsx                # Admin home with clinic cards
    AuthButtons.tsx                   # Google sign-in/sign-out buttons
    ClinicCard.tsx                    # Clinic navigation tile
    DoctorCard.tsx                    # Doctor navigation tile
    Header.tsx                        # Page header with optional back link
  lib/
    types.ts                          # Clinic, Doctor, AvailabilitySlot, Booking types
    time.ts                           # Time formatting, hourly slot generation
    supabase/                         # Three client factories + middleware helper
supabase/
  schema.sql                          # Tables, RLS policies, seed data, bookable_slots view
```

### Key Design Decisions

**Clinics are hardcoded in the UI.** The slugs `dental` and `aesthetic` appear as constants in multiple page files. Adding a clinic means editing several files, not just inserting a database row.

**Slots are 1-hour blocks.** The system doesn't support 30-minute or variable-length appointments. Every slot runs from `:00` to `:00`.

**No booking cancellation.** Patients can book but can't cancel. There's no UI or API for it.

**No race condition protection on bookings.** The booking API checks for duplicates then inserts, but there's no database transaction wrapping the two operations. Two patients could theoretically book the same slot simultaneously.

**Admin bulk operations are sequential.** The PUT endpoint for bulk slot creation loops through dates and hours one DB call at a time. No batching, no transaction.

---

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL        # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY   # Supabase anon (public) key
SUPABASE_SERVICE_ROLE_KEY       # Supabase service-role key (server only, bypasses RLS)
ADMIN_PASSWORD                  # Shared admin password
NEXT_PUBLIC_SITE_URL            # App URL (used for OAuth redirects)
```

---

## What It Doesn't Do

- No patient dashboard (no "my appointments" view).
- No appointment cancellation or rescheduling.
- No email/SMS notifications or reminders.
- No doctor profile pages (only cards with photo, name, specialty, and bio on the listing).
- No multi-location or multi-org support.
- No admin user accounts or audit log.
- No payment processing.

It books appointments. That's the scope.
