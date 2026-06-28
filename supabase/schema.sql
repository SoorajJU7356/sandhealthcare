-- Sand Health Care - Supabase schema
-- Run this in the Supabase SQL Editor after creating your project.

-- Clinics
create table if not exists public.clinics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  created_at timestamptz default now()
);

-- Doctors
create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  name text not null,
  specialty text,
  created_at timestamptz default now()
);

-- Availability slots (admin enables these; patients book them)
create table if not exists public.availability_slots (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  date date not null,
  start_time time not null,
  end_time time not null,
  is_available boolean not null default true,
  created_at timestamptz default now(),
  unique (doctor_id, date, start_time)
);

-- Bookings
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  slot_id uuid not null references public.availability_slots(id) on delete cascade,
  patient_id uuid not null references auth.users(id) on delete cascade,
  patient_name text,
  patient_email text,
  status text not null default 'confirmed',
  created_at timestamptz default now(),
  unique (slot_id)
);

-- Seed clinics and doctors
insert into public.clinics (name, slug) values
  ('Dental', 'dental'),
  ('Boobs', 'boobs')
on conflict (slug) do nothing;

insert into public.doctors (clinic_id, name, specialty)
select c.id, d.name, d.specialty
from public.clinics c
join (
  values
    ('dental', 'Dr. Sarah Mitchell', 'General Dentistry'),
    ('dental', 'Dr. James Chen', 'Orthodontics'),
    ('boobs', 'Dr. Emily Rodriguez', 'Breast Health'),
    ('boobs', 'Dr. Michael Thompson', 'Surgical Consultation')
) as d(slug, name, specialty) on c.slug = d.slug
on conflict do nothing;

-- Row Level Security
alter table public.clinics enable row level security;
alter table public.doctors enable row level security;
alter table public.availability_slots enable row level security;
alter table public.bookings enable row level security;

create policy "clinics_select" on public.clinics for select using (true);
create policy "doctors_select" on public.doctors for select using (true);
create policy "slots_select" on public.availability_slots for select using (true);
create policy "bookings_select_own" on public.bookings for select using (auth.uid() = patient_id);
create policy "bookings_insert_own" on public.bookings for insert with check (auth.uid() = patient_id);

-- View: slots that are enabled and not yet booked
create or replace view public.bookable_slots as
select s.*
from public.availability_slots s
where s.is_available = true
  and not exists (
    select 1 from public.bookings b where b.slot_id = s.id
  );

grant select on public.bookable_slots to anon, authenticated;
