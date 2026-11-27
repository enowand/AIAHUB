-- Student profile records used by the AIA Hub student and exercise pages.
-- Run once in the Supabase SQL Editor for the project configured in supabase-config.js.

create table if not exists public.student_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  nickname text not null default '',
  grade_house text not null default '',
  preferred_position text not null default '',
  bio text not null default '',
  weight_kg numeric(6,2),
  height_cm numeric(6,2),
  fitness_goal text not null default 'all-round',
  workouts_completed integer not null default 0 check (workouts_completed >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.student_profiles enable row level security;
grant select, insert, update on public.student_profiles to authenticated;

 drop policy if exists "Students read own profile" on public.student_profiles;
create policy "Students read own profile"
  on public.student_profiles for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Students create own profile" on public.student_profiles;
create policy "Students create own profile"
  on public.student_profiles for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Students update own profile" on public.student_profiles;
create policy "Students update own profile"
  on public.student_profiles for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
-- If a partial version exists already, add the fields expected by the student pages.
alter table public.student_profiles add column if not exists full_name text not null default '';
alter table public.student_profiles add column if not exists nickname text not null default '';
alter table public.student_profiles add column if not exists grade_house text not null default '';
alter table public.student_profiles add column if not exists preferred_position text not null default '';
alter table public.student_profiles add column if not exists bio text not null default '';
alter table public.student_profiles add column if not exists weight_kg numeric(6,2);
alter table public.student_profiles add column if not exists height_cm numeric(6,2);
alter table public.student_profiles add column if not exists fitness_goal text not null default 'all-round';
alter table public.student_profiles add column if not exists workouts_completed integer not null default 0;
alter table public.student_profiles add column if not exists created_at timestamptz not null default now();
alter table public.student_profiles add column if not exists updated_at timestamptz not null default now();

notify pgrst, 'reload schema';
