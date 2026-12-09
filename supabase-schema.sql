-- Block Library: konta, profile, pobrania i odznaki
-- Uruchom cały plik w Supabase SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  avatar_url text,
  downloads_count integer not null default 0 check (downloads_count >= 0),
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_username_lower_idx on public.profiles (lower(username));

create table if not exists public.badges (
  id text primary key,
  name text not null,
  description text not null,
  icon text not null default '✦'
);
insert into public.badges (id,name,description,icon) values
 ('first_download','Pierwsze pobranie','Pobrałeś swój pierwszy zasób.','⬇'),
 ('collector_5','Kolekcjoner','Pobrałeś 5 zasobów.','📦'),
 ('collector_25','Ekspert biblioteki','Pobrałeś 25 zasobów.','🏆')
on conflict (id) do update set name=excluded.name, description=excluded.description, icon=excluded.icon;

create table if not exists public.user_badges (
  user_id uuid not null references public.profiles(id) on delete cascade,
  badge_id text not null references public.badges(id) on delete cascade,
  earned_at timestamptz not null default now(),
  primary key (user_id,badge_id)
);

create table if not exists public.user_downloads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  resource_title text not null,
  created_at timestamptz not null default now()
);
create index if not exists user_downloads_user_idx on public.user_downloads(user_id);

create or replace function public.create_profile_for_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare requested_username text;
begin
  requested_username := coalesce(new.raw_user_meta_data->>'username', 'Player_' || substr(new.id::text,1,8));
  if requested_username !~ '^[A-Za-z0-9_]{3,20}$' then
    requested_username := 'Player_' || substr(new.id::text,1,8);
  end if;
  insert into public.profiles (id, username) values (new.id, requested_username);
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users
for each row execute procedure public.create_profile_for_new_user();

create or replace function public.track_user_download()
returns trigger language plpgsql security definer set search_path = public
as $$
declare total_downloads integer;
begin
  update public.profiles set downloads_count = downloads_count + 1 where id = new.user_id
  returning downloads_count into total_downloads;
  if total_downloads >= 1 then
    insert into public.user_badges(user_id,badge_id) values(new.user_id,'first_download') on conflict do nothing;
  end if;
  if total_downloads >= 5 then
    insert into public.user_badges(user_id,badge_id) values(new.user_id,'collector_5') on conflict do nothing;
  end if;
  if total_downloads >= 25 then
    insert into public.user_badges(user_id,badge_id) values(new.user_id,'collector_25') on conflict do nothing;
  end if;
  return new;
end;
$$;
drop trigger if exists on_user_download_created on public.user_downloads;
create trigger on_user_download_created after insert on public.user_downloads
for each row execute procedure public.track_user_download();

alter table public.profiles enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.user_downloads enable row level security;

drop policy if exists "Profiles are publicly readable" on public.profiles;
create policy "Profiles are publicly readable" on public.profiles for select using (true);
drop policy if exists "Users can update own public profile" on public.profiles;
create policy "Users can update own public profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
revoke update on public.profiles from anon, authenticated;
grant update (username, avatar_url) on public.profiles to authenticated;

drop policy if exists "Badges are publicly readable" on public.badges;
create policy "Badges are publicly readable" on public.badges for select using (true);
drop policy if exists "Earned badges are publicly readable" on public.user_badges;
create policy "Earned badges are publicly readable" on public.user_badges for select using (true);
drop policy if exists "Users can read own downloads" on public.user_downloads;
create policy "Users can read own downloads" on public.user_downloads for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can add own downloads" on public.user_downloads;
create policy "Users can add own downloads" on public.user_downloads for insert to authenticated with check (auth.uid() = user_id);

grant select on public.profiles, public.badges, public.user_badges to anon, authenticated;
grant select, insert on public.user_downloads to authenticated;
