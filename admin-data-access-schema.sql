-- Run after admin-content-schema.sql and admin-profile-schema.sql.
-- Table grants work together with the admin-only RLS policies in those setup files.
revoke all on public.gallery_media, public.admin_announcements from public, anon, authenticated;
grant select on public.gallery_media, public.admin_announcements to anon, authenticated;
grant insert, update, delete on public.gallery_media, public.admin_announcements to authenticated;

revoke all on public.admin_profiles from public, anon, authenticated;
grant select, insert, update on public.admin_profiles to authenticated;

revoke all on function public.is_aia_admin_account() from public, anon;
grant execute on function public.is_aia_admin_account() to authenticated;

notify pgrst, 'reload schema';