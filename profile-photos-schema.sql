-- Run once in the Supabase SQL Editor to enable user profile photo uploads.
-- Images are public to display beside names; each signed-in user can only
-- upload, replace, or delete files inside their own user-id folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', true, 5242880, array['image/jpeg'])
on conflict (id) do update
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg'];

drop policy if exists "Public can view AiA profile photos" on storage.objects;
create policy "Public can view AiA profile photos"
on storage.objects for select
using (bucket_id = 'profile-photos');

drop policy if exists "Users upload their own AiA profile photos" on storage.objects;
create policy "Users upload their own AiA profile photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'profile-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users replace their own AiA profile photos" on storage.objects;
create policy "Users replace their own AiA profile photos"
on storage.objects for update to authenticated
using (
  bucket_id = 'profile-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'profile-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users delete their own AiA profile photos" on storage.objects;
create policy "Users delete their own AiA profile photos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'profile-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);