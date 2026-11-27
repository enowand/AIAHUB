-- One-time setup for editable coach profiles.
create table if not exists public.coach_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  display_name text not null default '',
  coaching_title text not null default 'Coach',
  sports text[] not null default '{}',
  phone text not null default '',
  bio text not null default '',
  avatar_url text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.coach_profiles enable row level security;
create or replace function public.is_aia_coach_account()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.user_roles r where r.user_id=auth.uid() and lower(r.role::text)='coach') $$;
drop policy if exists "Coaches read own profile" on public.coach_profiles;
create policy "Coaches read own profile" on public.coach_profiles for select using (user_id=auth.uid() and public.is_aia_coach_account());
drop policy if exists "Coaches create own profile" on public.coach_profiles;
create policy "Coaches create own profile" on public.coach_profiles for insert with check (user_id=auth.uid() and public.is_aia_coach_account());
drop policy if exists "Coaches update own profile" on public.coach_profiles;
create policy "Coaches update own profile" on public.coach_profiles for update using (user_id=auth.uid() and public.is_aia_coach_account()) with check (user_id=auth.uid() and public.is_aia_coach_account());
