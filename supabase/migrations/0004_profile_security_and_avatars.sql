-- WIBUDESU profile repair and avatar storage.
-- Requires 0001_initial_schema.sql, 0002_wibudesu_features.sql,
-- and 0003_storage_and_account_policies.sql.
-- Safe to run more than once.

begin;

-- Backfill profiles for auth users created before the signup trigger existed.
insert into public.profiles (id, display_name)
select
  u.id,
  left(coalesce(nullif(u.raw_user_meta_data->>'display_name',''),
                nullif(split_part(coalesce(u.email,''),'@',1),''),'Wibu'),40)
from auth.users u
left join public.profiles p on p.id=u.id
where p.id is null
on conflict (id) do nothing;

-- IMPORTANT: remove legacy usernames that violate the new format BEFORE
-- adding the CHECK constraint. This preserves accounts and all watch stats.
-- The user can set a new username from the profile editor.
update public.profiles
set username = null
where username is not null
  and username !~ '^[a-z0-9_]{3,24}$';

-- Clean legacy display names/bios that would violate the constraints.
update public.profiles
set display_name = left(nullif(btrim(display_name),''),40)
where display_name is not null
  and (char_length(btrim(display_name)) = 0 or char_length(display_name) > 40);

update public.profiles
set bio = left(coalesce(bio,''),180)
where bio is null or char_length(bio) > 180;

alter table public.profiles
  drop constraint if exists profiles_username_format_check,
  add constraint profiles_username_format_check
    check (username is null or username ~ '^[a-z0-9_]{3,24}$'),
  drop constraint if exists profiles_display_name_length_check,
  add constraint profiles_display_name_length_check
    check (display_name is null or char_length(display_name) between 1 and 40),
  drop constraint if exists profiles_bio_length_check,
  add constraint profiles_bio_length_check
    check (char_length(bio) <= 180);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-avatars','profile-avatars',true,3145728,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public=excluded.public,
  file_size_limit=excluded.file_size_limit,
  allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Public can read profile avatars" on storage.objects;
create policy "Public can read profile avatars"
on storage.objects for select
using (bucket_id='profile-avatars');

drop policy if exists "Users upload own profile avatar" on storage.objects;
create policy "Users upload own profile avatar"
on storage.objects for insert to authenticated
with check (
  bucket_id='profile-avatars'
  and (storage.foldername(name))[1]=(select auth.uid())::text
);

drop policy if exists "Users update own profile avatar" on storage.objects;
create policy "Users update own profile avatar"
on storage.objects for update to authenticated
using (
  bucket_id='profile-avatars'
  and (storage.foldername(name))[1]=(select auth.uid())::text
)
with check (
  bucket_id='profile-avatars'
  and (storage.foldername(name))[1]=(select auth.uid())::text
);

drop policy if exists "Users delete own profile avatar" on storage.objects;
create policy "Users delete own profile avatar"
on storage.objects for delete to authenticated
using (
  bucket_id='profile-avatars'
  and (storage.foldername(name))[1]=(select auth.uid())::text
);

create index if not exists schedules_day_time_idx
  on public.schedules(airing_day, airing_time);
create index if not exists profiles_role_idx
  on public.profiles(role);

commit;
