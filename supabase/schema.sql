-- Sand Health Care - Supabase schema
-- Run this in the Supabase SQL Editor after creating your project.

-- Clinics
create table if not exists public.clinics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  created_at timestamptz default now()
);

-- Doctors (shown with photo + bio)
create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  name text not null,
  specialty text,
  bio text,
  photo_url text,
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
  patient_id uuid,
  patient_name text,
  patient_email text,
  status text not null default 'confirmed',
  created_at timestamptz default now(),
  unique (slot_id)
);

-- Seed clinics
insert into public.clinics (name, slug, description) values
  ('Dental', 'dental', 'Cleanings, fillings, orthodontics and more.'),
  ('Aesthetic', 'aesthetic', 'Injectables, laser treatments and body contouring.')
on conflict (slug) do nothing;

-- Seed doctors: 2 dental, 3 aesthetic (each a distinct procedure)
insert into public.doctors (clinic_id, name, specialty, bio, photo_url)
select c.id, d.name, d.specialty, d.bio, d.photo_url
from public.clinics c
join (
  values
    (
      'dental',
      'Dr. Sarah Mitchell',
      'General Dentistry',
      'Routine checkups, cleanings and fillings with a gentle, preventive approach.',
      'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop'
    ),
    (
      'dental',
      'Dr. James Chen',
      'Orthodontics',
      'Braces and clear aligners to straighten teeth and correct bite alignment.',
      'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop'
    ),
    (
      'aesthetic',
      'Dr. Emily Rodriguez',
      'Botox & Dermal Fillers',
      'Anti-wrinkle injections and fillers to smooth lines and restore facial volume.',
      'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=400&fit=crop'
    ),
    (
      'aesthetic',
      'Dr. Michael Thompson',
      'Laser Skin Treatments',
      'Laser resurfacing and pigmentation therapy for clearer, brighter skin.',
      'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=400&fit=crop'
    ),
    (
      'aesthetic',
      'Dr. Priya Anand',
      'Body Contouring',
      'Non-surgical fat reduction and skin tightening to sculpt and define.',
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop'
    )
) as d(slug, name, specialty, bio, photo_url) on c.slug = d.slug
on conflict do nothing;

-- Row Level Security
alter table public.clinics enable row level security;
alter table public.doctors enable row level security;
alter table public.availability_slots enable row level security;
alter table public.bookings enable row level security;

create policy "clinics_select" on public.clinics for select using (true);
create policy "doctors_select" on public.doctors for select using (true);
create policy "slots_select" on public.availability_slots for select using (true);
create policy "bookings_select_all" on public.bookings for select using (true);
create policy "bookings_insert_all" on public.bookings for insert with check (true);

-- View: slots that are enabled and not yet booked
create or replace view public.bookable_slots as
select s.*
from public.availability_slots s
where s.is_available = true
  and not exists (
    select 1 from public.bookings b where b.slot_id = s.id
  );

grant select on public.bookable_slots to anon, authenticated;

-- Table-level grants (required when auto_expose_new_tables is disabled)
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select on public.clinics, public.doctors, public.availability_slots, public.bookable_slots to anon, authenticated;
grant select, insert on public.bookings to anon, authenticated;
