-- ============================================================
-- A UNIVERSE NAMED YUMNA — secure backend setup
-- Run this once in Supabase Dashboard → SQL Editor → New query.
-- ============================================================

-- 1. Public site content (one JSON document, editable only by admins)
create table if not exists public.site_content (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Administrator allow-list. No visitor can read this table.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 3. Server-side administrator check used by Row Level Security.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on table public.admins from anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- 4. Private tables for the secret page. Only the server (service role) can read them.
create table if not exists public.secret_config (
  id integer primary key check (id = 1),
  password_hash text not null,
  salt text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.secret_content (
  id integer primary key check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

revoke all on table public.secret_config from anon, authenticated;
revoke all on table public.secret_content from anon, authenticated;
grant all on table public.secret_config to service_role;
grant all on table public.secret_content to service_role;

-- 5. Row Level Security for public.site_content
alter table public.site_content enable row level security;
alter table public.admins enable row level security;
alter table public.secret_config enable row level security;
alter table public.secret_content enable row level security;

revoke all on table public.site_content from anon, authenticated;
grant select on table public.site_content to anon, authenticated;
grant insert, update, delete on table public.site_content to authenticated;

drop policy if exists "Anyone can read published content" on public.site_content;
create policy "Anyone can read published content"
  on public.site_content for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can add content" on public.site_content;
create policy "Admins can add content"
  on public.site_content for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update content" on public.site_content;
create policy "Admins can update content"
  on public.site_content for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete content" on public.site_content;
create policy "Admins can delete content"
  on public.site_content for delete
  to authenticated
  using (public.is_admin());

-- 6. Storage buckets: public media and private media
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media', 'media', true, 20971520, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/webm', 'audio/aac']),
  ('private-media', 'private-media', false, 20971520, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view public media" on storage.objects;
create policy "Anyone can view public media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "Admins can manage public media" on storage.objects;
create policy "Admins can manage public media"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admins can manage private media" on storage.objects;
create policy "Admins can manage private media"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'private-media' and public.is_admin())
  with check (bucket_id = 'private-media' and public.is_admin());

-- ============================================================
-- AFTER creating your admin user in Authentication → Users,
-- run this once (replace the email address):
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'you@example.com'
--   on conflict do nothing;
--
-- Then set the secret-page password and save all content in
-- the private editor at /admin.
-- ============================================================
