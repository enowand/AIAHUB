-- One-time Supabase setup for club-account profiles, events, and announcements.
create table if not exists public.club_profiles (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  category text not null default 'Student club',
  description text not null default '',
  contact_email text not null default '',
  updated_at timestamptz not null default now()
);
create table if not exists public.club_events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  event_date date not null,
  location text not null default '',
  details text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.club_updates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);
create or replace function public.is_aia_club_account()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles r where r.user_id=auth.uid() and lower(r.role::text)='club') $$;
alter table public.club_profiles enable row level security;
alter table public.club_events enable row level security;
alter table public.club_updates enable row level security;
drop policy if exists "Public can view club profiles" on public.club_profiles;
create policy "Public can view club profiles" on public.club_profiles for select using (true);
drop policy if exists "Club owners manage profiles" on public.club_profiles;
create policy "Club owners manage profiles" on public.club_profiles for all using (owner_id=auth.uid() and public.is_aia_club_account()) with check (owner_id=auth.uid() and public.is_aia_club_account());
drop policy if exists "Public can view club events" on public.club_events;
create policy "Public can view club events" on public.club_events for select using (true);
drop policy if exists "Club owners manage events" on public.club_events;
create policy "Club owners manage events" on public.club_events for all using (owner_id=auth.uid() and public.is_aia_club_account()) with check (owner_id=auth.uid() and public.is_aia_club_account());
drop policy if exists "Public can view club updates" on public.club_updates;
create policy "Public can view club updates" on public.club_updates for select using (true);
drop policy if exists "Club owners manage updates" on public.club_updates;
create policy "Club owners manage updates" on public.club_updates for all using (owner_id=auth.uid() and public.is_aia_club_account()) with check (owner_id=auth.uid() and public.is_aia_club_account());
