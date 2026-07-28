-- ============================================================
-- OmniContact PRD Studio — Supabase schema
-- Run this entire file once in Supabase SQL Editor
-- (Dashboard → SQL Editor → New query → paste → Run)
-- ============================================================

-- 1. PROFILES ---------------------------------------------------
-- Stores first_name / last_name / email alongside each auth user,
-- plus a lifetime AI-generation counter for the dashboard stat card.
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  first_name text not null,
  last_name text not null,
  email text not null,
  total_generations integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create a profile row whenever someone signs up. Reads
-- first_name/last_name out of the signUp() metadata payload.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, first_name, last_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'first_name', ''),
    coalesce(new.raw_user_meta_data->>'last_name', ''),
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Atomically bumps the logged-in user's lifetime generation count.
-- Called from the frontend after each successful AI draft.
create or replace function public.increment_total_generations()
returns void as $$
begin
  update public.profiles
  set total_generations = total_generations + 1
  where id = auth.uid();
end;
$$ language plpgsql security definer;

-- 2. PRDS ---------------------------------------------------------
create table if not exists public.prds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  notes text,
  vertical text,
  channel text,
  markdown text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.prds enable row level security;

create policy "Users can view own PRDs"
  on public.prds for select
  using (auth.uid() = user_id);

create policy "Users can insert own PRDs"
  on public.prds for insert
  with check (auth.uid() = user_id);

create policy "Users can update own PRDs"
  on public.prds for update
  using (auth.uid() = user_id);

create policy "Users can delete own PRDs"
  on public.prds for delete
  using (auth.uid() = user_id);

create index if not exists prds_user_id_created_at_idx
  on public.prds (user_id, created_at desc);
