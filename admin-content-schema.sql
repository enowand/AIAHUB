-- One-time Supabase setup for admin gallery uploads, team profiles, and site announcements.
-- Run in the Supabase SQL editor. Admin pages remain protected by user_roles.

create table if not exists public.gallery_media (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text not null default '',
  collection_id text not null,
  media_type text not null check (media_type in ('image','video')),
  file_path text not null unique,
  public_url text not null,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  audience text not null default 'everyone' check (audience in ('everyone','students','coaches','clubs')),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.gallery_media enable row level security;
alter table public.admin_announcements enable row level security;


create table if not exists public.about_team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  image_url text not null default '',
  file_path text not null default '',
  sort_order integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Seed the founding AIA Hub team. The portrait files are part of the site assets.
-- Fixed IDs make this safe to run again without duplicating profiles or undoing edits.
insert into public.about_team_members (id, name, role, image_url, file_path, sort_order)
values
  ('6d98bd7a-0c3e-4e48-9642-1bc3de801001', 'Joel Mbabazi', 'Founder & Co-developer', 'assets/about-team/joel-mbabazi.jpg', '', 0),
  ('6d98bd7a-0c3e-4e48-9642-1bc3de801002', 'Enoch Naawula Wanda', 'Lead Developer', 'assets/about-team/enoch-naawula-wanda.jpg', '', 1),
  ('6d98bd7a-0c3e-4e48-9642-1bc3de801003', 'Isaiah Eureo', 'Graphics Designer', 'assets/about-team/isaiah-eureo.jpg', '', 2),
  ('6d98bd7a-0c3e-4e48-9642-1bc3de801004', 'Noel Muwanguzi', 'Lead Editor', 'assets/about-team/noel-muwanguzi.jpg', '', 3),
  ('6d98bd7a-0c3e-4e48-9642-1bc3de801005', 'Lydia Ajore', 'Media Manager', 'assets/about-team/lydia-ajore.jpg', '', 4)
on conflict (id) do nothing;

-- Fill Joel's portrait for installs where the profile was seeded before his photo arrived.
update public.about_team_members
set image_url = 'assets/about-team/joel-mbabazi.jpg'
where id = '6d98bd7a-0c3e-4e48-9642-1bc3de801001'
  and coalesce(image_url, '') = '';

-- Update the previously seeded titles once, while leaving later admin edits alone.
update public.about_team_members
set role = 'Founder & Co-developer'
where id = '6d98bd7a-0c3e-4e48-9642-1bc3de801001'
  and role in ('Founder', 'Co-founder & Co-developer');
update public.about_team_members
set role = 'Media Manager'
where id = '6d98bd7a-0c3e-4e48-9642-1bc3de801005'
  and role = 'Lead Photographer';

alter table public.about_team_members enable row level security;
create or replace function public.is_aia_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles r where r.user_id = auth.uid() and lower(r.role::text) in ('admin','administrator')) $$;

drop policy if exists "Public can view AiA team members" on public.about_team_members;
create policy "Public can view AiA team members" on public.about_team_members for select using (true);
drop policy if exists "Admins manage AiA team members" on public.about_team_members;
create policy "Admins manage AiA team members" on public.about_team_members for all using (public.is_aia_admin()) with check (public.is_aia_admin());
grant select on public.about_team_members to anon, authenticated;
grant insert, update, delete on public.about_team_members to authenticated;
drop policy if exists "Public can view gallery media" on public.gallery_media;
create policy "Public can view gallery media" on public.gallery_media for select using (true);
drop policy if exists "Admins manage gallery media" on public.gallery_media;
create policy "Admins manage gallery media" on public.gallery_media for all using (public.is_aia_admin()) with check (public.is_aia_admin());
drop policy if exists "Public can view announcements" on public.admin_announcements;
create policy "Public can view announcements" on public.admin_announcements for select using (true);
drop policy if exists "Admins manage announcements" on public.admin_announcements;
create policy "Admins manage announcements" on public.admin_announcements for all using (public.is_aia_admin()) with check (public.is_aia_admin());

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('gallery-media','gallery-media',true,52428800,array['image/*','video/*'])
on conflict (id) do update set public=true,file_size_limit=52428800,allowed_mime_types=array['image/*','video/*'];

drop policy if exists "Public can view AiA gallery objects" on storage.objects;
create policy "Public can view AiA gallery objects" on storage.objects for select using (bucket_id='gallery-media');
drop policy if exists "Admins upload AiA gallery objects" on storage.objects;
create policy "Admins upload AiA gallery objects" on storage.objects for insert with check (bucket_id='gallery-media' and public.is_aia_admin());
drop policy if exists "Admins update AiA gallery objects" on storage.objects;
create policy "Admins update AiA gallery objects" on storage.objects for update using (bucket_id='gallery-media' and public.is_aia_admin()) with check (bucket_id='gallery-media' and public.is_aia_admin());
drop policy if exists "Admins delete AiA gallery objects" on storage.objects;
create policy "Admins delete AiA gallery objects" on storage.objects for delete using (bucket_id='gallery-media' and public.is_aia_admin());


-- Explicit API privileges for admin-managed public content.
revoke all on public.gallery_media, public.admin_announcements from public, anon, authenticated;
grant select on public.gallery_media, public.admin_announcements to anon, authenticated;
grant insert, update, delete on public.gallery_media, public.admin_announcements to authenticated;
