-- One-time setup for editable administrator profiles.
create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  display_name text not null default '',
  badge text not null default 'Administrator',
  bio text not null default '',
  phone text not null default '',
  avatar_url text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.admin_profiles enable row level security;
create or replace function public.is_aia_admin_account()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.user_roles r where r.user_id=auth.uid() and lower(r.role::text) in ('admin','administrator')) $$;
drop policy if exists "Admins read own profile" on public.admin_profiles;
create policy "Admins read own profile" on public.admin_profiles for select using (user_id=auth.uid() and public.is_aia_admin_account());
drop policy if exists "Admins create own profile" on public.admin_profiles;
create policy "Admins create own profile" on public.admin_profiles for insert with check (user_id=auth.uid() and public.is_aia_admin_account());
drop policy if exists "Admins update own profile" on public.admin_profiles;
create policy "Admins update own profile" on public.admin_profiles for update using (user_id=auth.uid() and public.is_aia_admin_account()) with check (user_id=auth.uid() and public.is_aia_admin_account());


-- Explicit API privileges for the admin profile editor.
revoke all on public.admin_profiles from public, anon, authenticated;
grant select, insert, update on public.admin_profiles to authenticated;
revoke all on function public.is_aia_admin_account() from public, anon;
grant execute on function public.is_aia_admin_account() to authenticated;