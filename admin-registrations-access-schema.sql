-- Allow admins to view the student sports request feed in Admin Workspace.
-- Run after Account roles and coach records setup.
drop policy if exists "Admins read sport registrations" on public.sport_registrations;
create policy "Admins read sport registrations"
  on public.sport_registrations for select to authenticated
  using (public.is_aia_admin());
notify pgrst, 'reload schema';