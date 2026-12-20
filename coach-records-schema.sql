-- Shared coach records for AIA Hub.
-- Run once in the Supabase SQL Editor after the account roles schema.
create or replace function public.is_aia_coach()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role in ('coach','club')
  );
$$;
revoke all on function public.is_aia_coach() from public, anon;
grant execute on function public.is_aia_coach() to authenticated;

create table if not exists public.coach_attendance (
  id uuid primary key default gen_random_uuid(),
  student_user_id uuid references auth.users(id) on delete cascade,
  student_name text not null default 'Player',
  player_key text not null,
  sport_id text not null,
  sport_name text not null,
  session_date date not null,
  status text not null check (status in ('present','late','absent')),
  session_note text not null default '',
  coach_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (student_user_id, sport_id, session_date)
);
alter table public.coach_attendance add column if not exists student_name text not null default 'Player';
-- Weekly checkbox attendance also supports listed players without AiA accounts.
alter table public.coach_attendance add column if not exists player_key text;
update public.coach_attendance
set player_key = case
  when student_user_id is not null then 'user:' || student_user_id::text
  else 'roster:' || sport_id || ':' || coalesce(nullif(regexp_replace(lower(trim(student_name)), '\s+', '-', 'g'), ''), 'player')
end
where player_key is null;
alter table public.coach_attendance alter column student_user_id drop not null;
alter table public.coach_attendance alter column player_key set not null;
create unique index if not exists coach_attendance_week_player_uidx
  on public.coach_attendance(sport_id, session_date, player_key);
create table if not exists public.coach_player_stats (
  id uuid primary key default gen_random_uuid(),
  student_user_id uuid references auth.users(id) on delete cascade,
  player_name text not null,
  sport_id text not null,
  sport_name text not null,
  metric text not null,
  value numeric not null check (value >= 0),
  note text not null default '',
  recorded_on date not null default current_date,
  coach_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.coach_announcements (
  id uuid primary key default gen_random_uuid(),
  audience text not null default 'all',
  sport_name text not null default 'All sports',
  title text not null,
  body text not null,
  publish_date date not null default current_date,
  coach_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.coach_public_sports (
  sport_id text primary key,
  players jsonb not null default '[]'::jsonb,
  stats jsonb not null default '[]'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
create table if not exists public.coach_sessions (
  id uuid primary key default gen_random_uuid(),
  sport_id text not null,
  sport_name text not null,
  session_date date not null,
  start_time time,
  focus text not null,
  notes text not null default '',
  coach_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.coach_attendance enable row level security;
alter table public.coach_player_stats enable row level security;
alter table public.coach_announcements enable row level security;
alter table public.coach_sessions enable row level security;
alter table public.coach_public_sports enable row level security;
revoke all on public.coach_attendance, public.coach_player_stats, public.coach_announcements, public.coach_sessions, public.coach_public_sports from anon, authenticated;
grant select, insert, update, delete on public.coach_attendance, public.coach_player_stats, public.coach_announcements, public.coach_sessions to authenticated;
grant select on public.coach_public_sports to anon, authenticated;
grant insert, update, delete on public.coach_public_sports to authenticated;

drop policy if exists "Public read coach public sports" on public.coach_public_sports;
create policy "Public read coach public sports" on public.coach_public_sports for select to anon, authenticated using (true);
drop policy if exists "Coaches manage public sports" on public.coach_public_sports;
create policy "Coaches manage public sports" on public.coach_public_sports for all to authenticated
using (public.is_aia_coach())
with check (public.is_aia_coach() and updated_by = (select auth.uid()));
drop policy if exists "Coaches manage attendance" on public.coach_attendance;
create policy "Coaches manage attendance" on public.coach_attendance for all to authenticated
using (public.is_aia_coach()) with check (public.is_aia_coach() and coach_id = (select auth.uid()));
drop policy if exists "Students read own attendance" on public.coach_attendance;
create policy "Students read own attendance" on public.coach_attendance for select to authenticated
using (student_user_id = (select auth.uid()));

drop policy if exists "Coaches manage player stats" on public.coach_player_stats;
create policy "Coaches manage player stats" on public.coach_player_stats for all to authenticated
using (public.is_aia_coach()) with check (public.is_aia_coach() and coach_id = (select auth.uid()));
drop policy if exists "Students read own player stats" on public.coach_player_stats;
create policy "Students read own player stats" on public.coach_player_stats for select to authenticated
using (student_user_id = (select auth.uid()));

drop policy if exists "Authenticated users read announcements" on public.coach_announcements;
create policy "Authenticated users read announcements" on public.coach_announcements for select to authenticated using (true);
drop policy if exists "Coaches manage own announcements" on public.coach_announcements;
create policy "Coaches manage own announcements" on public.coach_announcements for all to authenticated
using (public.is_aia_coach() and coach_id = (select auth.uid()))
with check (public.is_aia_coach() and coach_id = (select auth.uid()));

drop policy if exists "Authenticated users read sessions" on public.coach_sessions;
create policy "Authenticated users read sessions" on public.coach_sessions for select to authenticated using (true);
drop policy if exists "Coaches manage own sessions" on public.coach_sessions;
create policy "Coaches manage own sessions" on public.coach_sessions for all to authenticated
using (public.is_aia_coach() and coach_id = (select auth.uid()))
with check (public.is_aia_coach() and coach_id = (select auth.uid()));

create index if not exists coach_attendance_sport_date_idx on public.coach_attendance(sport_id, session_date desc);
create index if not exists coach_player_stats_sport_date_idx on public.coach_player_stats(sport_id, recorded_on desc);
create index if not exists coach_announcements_date_idx on public.coach_announcements(publish_date desc);
create index if not exists coach_sessions_date_idx on public.coach_sessions(session_date);

notify pgrst, 'reload schema';


-- Shared student registrations and coach-managed student records.
-- This extends the coach records setup so student requests reach every coach account.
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

create table if not exists public.sport_registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sport_id text not null,
  sport_name text not null,
  full_name text not null default '',
  email text not null default '',
  player_number text not null default '',
  player_position text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  coach_note text not null default '',
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Safely extend an earlier manually-created registrations table.
alter table public.sport_registrations add column if not exists id uuid default gen_random_uuid();
do $$
declare
  id_type text;
begin
  select data_type into id_type
  from information_schema.columns
  where table_schema = 'public' and table_name = 'sport_registrations' and column_name = 'id';
  if id_type = 'uuid' then
    update public.sport_registrations set id = gen_random_uuid() where id is null;
    alter table public.sport_registrations alter column id set default gen_random_uuid();
    alter table public.sport_registrations alter column id set not null;
  end if;
end;
$$;
alter table public.sport_registrations add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.sport_registrations add column if not exists sport_id text not null default '';
alter table public.sport_registrations add column if not exists sport_name text not null default '';
alter table public.sport_registrations add column if not exists full_name text not null default '';
alter table public.sport_registrations add column if not exists email text not null default '';
alter table public.sport_registrations add column if not exists player_number text not null default '';
alter table public.sport_registrations add column if not exists player_position text not null default '';
alter table public.sport_registrations add column if not exists status text not null default 'pending';
alter table public.sport_registrations add column if not exists coach_note text not null default '';
alter table public.sport_registrations add column if not exists reviewed_by uuid references auth.users(id) on delete set null;
alter table public.sport_registrations add column if not exists reviewed_at timestamptz;
alter table public.sport_registrations add column if not exists created_at timestamptz not null default now();
create unique index if not exists sport_registrations_id_unique on public.sport_registrations(id);
create index if not exists sport_registrations_status_sport_date_idx on public.sport_registrations(status, sport_id, created_at desc);
create index if not exists sport_registrations_user_sport_idx on public.sport_registrations(user_id, sport_id);
-- Prevent duplicate active join requests for one student and sport. Keep existing rows untouched;
-- if duplicates already exist, the coach dashboard compacts them and this index waits until cleanup.
do $$
begin
  if not exists (
    select 1
    from public.sport_registrations
    where status in ('pending', 'approved')
    group by user_id, sport_id
    having count(*) > 1
  ) then
    create unique index if not exists sport_registrations_one_active_per_user_sport_uidx
      on public.sport_registrations(user_id, sport_id)
      where status in ('pending', 'approved');
  else
    raise notice 'Active duplicate sport requests exist; compact or remove duplicate rows before adding the unique request index.';
  end if;
end;
$$;

alter table public.student_profiles enable row level security;
alter table public.sport_registrations enable row level security;
grant select, insert, update on public.student_profiles to authenticated;
drop policy if exists "Students read own profile" on public.student_profiles;
create policy "Students read own profile" on public.student_profiles for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Students create own profile" on public.student_profiles;
create policy "Students create own profile" on public.student_profiles for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "Students update own profile" on public.student_profiles;
create policy "Students update own profile" on public.student_profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.sport_registrations from anon, authenticated;
grant select, insert, update on public.sport_registrations to authenticated;

-- Replace older policies so students cannot approve themselves and coaches share one queue.
do $$
declare
  old_policy record;
begin
  for old_policy in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public' and tablename in ('sport_registrations', 'student_profiles')
  loop
    execute format('drop policy if exists %I on public.%I', old_policy.policyname, old_policy.tablename);
  end loop;
end;
$$;

drop policy if exists "Students read own profile" on public.student_profiles;
create policy "Students read own profile" on public.student_profiles for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Students create own profile" on public.student_profiles;
create policy "Students create own profile" on public.student_profiles for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "Students update own profile" on public.student_profiles;
create policy "Students update own profile" on public.student_profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Students read own sport registrations" on public.sport_registrations;
create policy "Students read own sport registrations"
  on public.sport_registrations for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "Admins read sport registrations" on public.sport_registrations;
create policy "Admins read sport registrations"
  on public.sport_registrations for select to authenticated
  using (public.is_aia_admin());
drop policy if exists "Coaches read sport registrations" on public.sport_registrations;
create policy "Coaches read sport registrations"
  on public.sport_registrations for select to authenticated
  using (public.is_aia_coach());
drop policy if exists "Students submit pending sport registrations" on public.sport_registrations;
create policy "Students submit pending sport registrations"
  on public.sport_registrations for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending');
drop policy if exists "Coaches review sport registrations" on public.sport_registrations;
create policy "Coaches review sport registrations"
  on public.sport_registrations for update to authenticated
  using (public.is_aia_coach()) with check (public.is_aia_coach());

drop policy if exists "Coaches read registered student profiles" on public.student_profiles;
create policy "Coaches read registered student profiles"
  on public.student_profiles for select to authenticated
  using (
    public.is_aia_coach()
    and exists (select 1 from public.sport_registrations r where r.user_id = student_profiles.user_id)
  );

-- Coach updates are one transaction across the account profile and the sport entry.
create or replace function public.coach_update_student_record(
  p_registration_id text,
  p_full_name text,
  p_nickname text,
  p_grade_house text,
  p_preferred_position text,
  p_bio text,
  p_player_number text,
  p_player_position text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_user_id uuid;
  clean_name text := trim(coalesce(p_full_name, ''));
begin
  if not public.is_aia_coach() then
    raise exception 'Only a coach can update student records';
  end if;
  if clean_name = '' then
    raise exception 'Student name cannot be blank';
  end if;

  select user_id into target_user_id
  from public.sport_registrations
  where id::text = p_registration_id
  for update;
  if not found then
    raise exception 'Student registration not found';
  end if;

  update public.sport_registrations
  set full_name = clean_name,
      player_number = trim(coalesce(p_player_number, '')),
      player_position = trim(coalesce(p_player_position, ''))
  where id::text = p_registration_id;

  update public.sport_registrations
  set full_name = clean_name
  where user_id = target_user_id and id::text <> p_registration_id;

  insert into public.student_profiles(user_id, full_name, nickname, grade_house, preferred_position, bio, updated_at)
  values (
    target_user_id,
    clean_name,
    trim(coalesce(p_nickname, '')),
    trim(coalesce(p_grade_house, '')),
    trim(coalesce(p_preferred_position, '')),
    trim(coalesce(p_bio, '')),
    now()
  )
  on conflict (user_id) do update set
    full_name = excluded.full_name,
    nickname = excluded.nickname,
    grade_house = excluded.grade_house,
    preferred_position = excluded.preferred_position,
    bio = excluded.bio,
    updated_at = now();

  update public.profiles set full_name = clean_name where user_id = target_user_id;
end;
$$;
revoke all on function public.coach_update_student_record(text,text,text,text,text,text,text,text) from public, anon;
grant execute on function public.coach_update_student_record(text,text,text,text,text,text,text,text) to authenticated;

-- Keep approved student entries in the public sports rosters, without exposing email or account IDs.
create or replace function public.merge_aia_roster_player(current_players jsonb, next_player jsonb)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  roster jsonb := case when jsonb_typeof(current_players) = 'array' then current_players else '[]'::jsonb end;
  registration_key text := next_player ->> 'registration_id';
  matched_name text := lower(trim(coalesce(next_player ->> 'name', '')));
  has_match boolean;
begin
  select exists (
    select 1 from jsonb_array_elements(roster) as item
    where item ->> 'registration_id' = registration_key
      or (coalesce(item ->> 'registration_id', '') = '' and lower(trim(coalesce(item ->> 'name', ''))) = matched_name)
  ) into has_match;
  if has_match then
    select coalesce(jsonb_agg(
      case
        when item ->> 'registration_id' = registration_key
          or (coalesce(item ->> 'registration_id', '') = '' and lower(trim(coalesce(item ->> 'name', ''))) = matched_name)
        then next_player else item
      end
      order by ordinality
    ), '[]'::jsonb)
    into roster
    from jsonb_array_elements(roster) with ordinality as roster_items(item, ordinality);
    return roster;
  end if;
  return roster || jsonb_build_array(next_player);
end;
$$;
revoke all on function public.merge_aia_roster_player(jsonb,jsonb) from public, anon, authenticated;

create or replace function public.sync_aia_approved_registration_roster()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  roster_player jsonb;
begin
  if tg_op = 'DELETE' then
    update public.coach_public_sports cps
    set players = coalesce((
      select jsonb_agg(item order by ordinality)
      from jsonb_array_elements(case when jsonb_typeof(cps.players) = 'array' then cps.players else '[]'::jsonb end)
        with ordinality as roster_items(item, ordinality)
      where coalesce(item ->> 'registration_id', '') <> old.id::text
    ), '[]'::jsonb),
    updated_by = auth.uid(), updated_at = now()
    where cps.sport_id = old.sport_id;
    return old;
  end if;

  if tg_op = 'UPDATE' and old.status = 'approved'
     and (new.status <> 'approved' or new.sport_id <> old.sport_id) then
    update public.coach_public_sports cps
    set players = coalesce((
      select jsonb_agg(item order by ordinality)
      from jsonb_array_elements(case when jsonb_typeof(cps.players) = 'array' then cps.players else '[]'::jsonb end)
        with ordinality as roster_items(item, ordinality)
      where coalesce(item ->> 'registration_id', '') <> old.id::text
    ), '[]'::jsonb),
    updated_by = auth.uid(), updated_at = now()
    where cps.sport_id = old.sport_id;
  end if;

  if new.status = 'approved' then
    roster_player := jsonb_build_object(
      'registration_id', new.id::text,
      'name', new.full_name,
      'number', new.player_number,
      'position', new.player_position
    );
    insert into public.coach_public_sports(sport_id, players, updated_by, updated_at)
    values (new.sport_id, jsonb_build_array(roster_player), auth.uid(), now())
    on conflict (sport_id) do update set
      players = public.merge_aia_roster_player(public.coach_public_sports.players, roster_player),
      updated_by = auth.uid(), updated_at = now();
  end if;

  return new;
end;
$$;
revoke all on function public.sync_aia_approved_registration_roster() from public, anon;
drop trigger if exists sync_aia_approved_registration_roster on public.sport_registrations;
create trigger sync_aia_approved_registration_roster
  after insert or update of status, full_name, player_number, player_position or delete
  on public.sport_registrations
  for each row execute function public.sync_aia_approved_registration_roster();

notify pgrst, 'reload schema';