-- New Job - shared accounts + admin support panel (Supabase free tier)
-- Run in Supabase SQL editor.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  name text not null default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login_at timestamptz
);

create table if not exists public.support_snapshots (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  resume_profiles_count integer not null default 0,
  saved_jobs_count integer not null default 0,
  selected_jobs_count integer not null default 0,
  manual_jobs_count integer not null default 0,
  letters_count integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.support_snapshots enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

drop policy if exists "profiles_owner_read" on public.profiles;
create policy "profiles_owner_read"
  on public.profiles
  for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_owner_update" on public.profiles;
create policy "profiles_owner_update"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "profiles_owner_insert" on public.profiles;
create policy "profiles_owner_insert"
  on public.profiles
  for insert
  with check (auth.uid() = id);

drop policy if exists "support_owner_read" on public.support_snapshots;
create policy "support_owner_read"
  on public.support_snapshots
  for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "support_owner_upsert" on public.support_snapshots;
create policy "support_owner_upsert"
  on public.support_snapshots
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "support_owner_update" on public.support_snapshots;
create policy "support_owner_update"
  on public.support_snapshots
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Set owner account as admin after this user signs up.
-- Replace with your real owner e-mail.
update public.profiles
set role = 'admin', updated_at = now()
where lower(email) = lower('owner@example.com');
