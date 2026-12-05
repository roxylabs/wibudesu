-- WIBUDESU profile editor, avatar storage, and legacy profile repair.
-- Apply after migrations 0001, 0002, and 0003.

-- Profiles for accounts created before the profile trigger/migration was installed.
insert into public.profiles (id,display_name)
select u.id,coalesce(nullif(u.raw_user_meta_data->>'display_name',''),split_part(u.email,'@',1))
from auth.users u
left join public.profiles p on p.id=u.id
where p.id is null
on conflict (id) do nothing;

-- Legacy accounts may contain mixed-case, spaced, or otherwise invalid usernames.
-- Clear only invalid values; users can choose a valid username in Edit Profile.
-- NULL avoids collisions when older usernames normalize to the same value.
update public.profiles
set username = null
where username is not null
  and username !~ '^[a-z0-9_]{3,24}
  add constraint profiles_username_format_check
    check (username is null or username ~ '^[a-z0-9_]{3,24}$'),
  drop constraint if exists profiles_display_name_length_check,
  add constraint profiles_display_name_length_check
    check (display_name is null or char_length(display_name) between 1 and 40),
  drop constraint if exists profiles_bio_length_check,
  add constraint profiles_bio_length_check
    check (char_length(bio) <= 180);

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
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
with check (bucket_id='profile-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);

drop policy if exists "Users update own profile avatar" on storage.objects;
create policy "Users update own profile avatar"
on storage.objects for update to authenticated
using (bucket_id='profile-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text)
with check (bucket_id='profile-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);

drop policy if exists "Users delete own profile avatar" on storage.objects;
create policy "Users delete own profile avatar"
on storage.objects for delete to authenticated
using (bucket_id='profile-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);

create index if not exists schedules_day_time_idx on public.schedules(airing_day,airing_time);
create index if not exists profiles_role_idx on public.profiles(role);
;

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

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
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
with check (bucket_id='profile-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);

drop policy if exists "Users update own profile avatar" on storage.objects;
create policy "Users update own profile avatar"
on storage.objects for update to authenticated
using (bucket_id='profile-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text)
with check (bucket_id='profile-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);

drop policy if exists "Users delete own profile avatar" on storage.objects;
create policy "Users delete own profile avatar"
on storage.objects for delete to authenticated
using (bucket_id='profile-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);

create index if not exists schedules_day_time_idx on public.schedules(airing_day,airing_time);
create index if not exists profiles_role_idx on public.profiles(role);
