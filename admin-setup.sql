-- BLOCK LIBRARY: konfiguracja panelu administratora i katalogu zasobów
-- Uruchom cały plik w Supabase SQL Editor.
-- Na końcu zamień ADMIN_EMAIL na adres istniejącego konta w Authentication -> Users.
create table if not exists public.resources (
 id uuid primary key default gen_random_uuid(), title text not null,
 category text not null check(category in ('Schematy','Mapy','Mody','Resourcepacki')),
 description text not null, download_url text not null, image_url text,
 storage_path text, image_storage_path text, downloads_count integer not null default 0,
 created_at timestamptz not null default now()
);
alter table public.resources add column if not exists image_storage_path text;
alter table public.resources enable row level security;
drop policy if exists "Published resources are public" on public.resources;
create policy "Published resources are public" on public.resources for select using(true);
drop policy if exists "Admins manage resources" on public.resources;
create policy "Admins manage resources" on public.resources for all to authenticated
using(public.is_block_library_admin()) with check(public.is_block_library_admin());
grant select on public.resources to anon,authenticated;
grant insert,update,delete on public.resources to authenticated;
insert into storage.buckets(id,name,public,file_size_limit)
values('resources','resources',true,524288000)
on conflict(id) do update set public=true;
drop policy if exists "Public can read Block Library files" on storage.objects;
create policy "Public can read Block Library files" on storage.objects for select using(bucket_id='resources');
drop policy if exists "Admins upload Block Library files" on storage.objects;
create policy "Admins upload Block Library files" on storage.objects for insert to authenticated
with check(bucket_id='resources' and public.is_block_library_admin());
drop policy if exists "Admins update Block Library files" on storage.objects;
create policy "Admins update Block Library files" on storage.objects for update to authenticated
using(bucket_id='resources' and public.is_block_library_admin()) with check(bucket_id='resources' and public.is_block_library_admin());
drop policy if exists "Admins delete Block Library files" on storage.objects;
create policy "Admins delete Block Library files" on storage.objects for delete to authenticated
using(bucket_id='resources' and public.is_block_library_admin());
-- Dodaj pierwszego administratora. Konto musi już istnieć w Supabase Auth.
insert into public.admin_users(user_id)
select id from auth.users where lower(email)=lower('ADMIN_EMAIL')
on conflict(user_id) do nothing;
