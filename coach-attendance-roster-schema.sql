-- AIA Hub: support weekly attendance for every named roster player.
-- Run after coach-records-schema.sql. Safe to run once on an existing setup.
begin;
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
notify pgrst, 'reload schema';
commit;