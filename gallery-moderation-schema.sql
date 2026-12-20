-- Run after admin-content-schema.sql in the Supabase SQL editor.
-- Site photos remain in the repository. These records control their visibility.
create table if not exists public.gallery_hidden_photos (
  collection_id text not null,
  source text not null,
  primary key (collection_id, source)
);

alter table public.gallery_hidden_photos enable row level security;

drop policy if exists "Public can read gallery visibility" on public.gallery_hidden_photos;
create policy "Public can read gallery visibility" on public.gallery_hidden_photos
  for select using (true);

drop policy if exists "Admins manage gallery visibility" on public.gallery_hidden_photos;
create policy "Admins manage gallery visibility" on public.gallery_hidden_photos
  for all using (public.is_aia_admin()) with check (public.is_aia_admin());

revoke all on public.gallery_hidden_photos from public, anon, authenticated;
grant select on public.gallery_hidden_photos to anon, authenticated;
grant insert, delete on public.gallery_hidden_photos to authenticated;
