-- Minimum Supabase SQL for SLbooking
-- Run this in Supabase SQL Editor

create extension if not exists pgcrypto;

-- Profiles (used by AuthContext)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  email text,
  phone text,
  location text,
  bio text,
  avatar text,
  "joinedDate" text
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
for select using (auth.uid() = id);

create policy "profiles_insert_own" on public.profiles
for insert with check (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
for update using (auth.uid() = id);

-- Listings (minimum public browse + owner writes)
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  type text not null,
  district text,
  price numeric,
  currency text default 'LKR',
  description text,
  cover_image text,
  status text not null default 'published',
  created_at timestamptz not null default now()
);

create index if not exists listings_type_created_at_idx on public.listings (type, created_at desc);
create index if not exists listings_district_idx on public.listings (district);

alter table public.listings enable row level security;

create policy "listings_public_read" on public.listings
for select using (status = 'published');

create policy "listings_owner_insert" on public.listings
for insert with check (auth.uid() = owner_id);

create policy "listings_owner_update" on public.listings
for update using (auth.uid() = owner_id);
