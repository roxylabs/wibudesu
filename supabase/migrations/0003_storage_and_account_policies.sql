-- WIBUDESU storage, watch history write access, and safer profile setup.
-- Apply after 0001_initial_schema.sql and 0002_wibudesu_features.sql.

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values
 ('anime-posters','anime-posters',true,10485760,array['image/jpeg','image/png','image/webp','image/avif']),
 ('anime-videos','anime-videos',false,2147483648,array['video/mp4','video/webm','application/vnd.apple.mpegurl','application/x-mpegURL'])
on conflict (id) do update set
 public=excluded.public,
 file_size_limit=excluded.file_size_limit,
 allowed_mime_types=excluded.allowed_mime_types;

create policy "Public can read anime posters"
on storage.objects for select
using (bucket_id='anime-posters');

create policy "Staff upload anime posters"
on storage.objects for insert to authenticated
with check (bucket_id='anime-posters' and public.has_staff_access());

create policy "Staff update anime posters"
on storage.objects for update to authenticated
using (bucket_id='anime-posters' and public.has_staff_access())
with check (bucket_id='anime-posters' and public.has_staff_access());

create policy "Staff delete anime posters"
on storage.objects for delete to authenticated
using (bucket_id='anime-posters' and public.has_staff_access());

create policy "Staff read anime videos"
on storage.objects for select to authenticated
using (bucket_id='anime-videos' and public.has_staff_access());

create policy "Staff upload anime videos"
on storage.objects for insert to authenticated
with check (bucket_id='anime-videos' and public.has_staff_access());

create policy "Staff update anime videos"
on storage.objects for update to authenticated
using (bucket_id='anime-videos' and public.has_staff_access())
with check (bucket_id='anime-videos' and public.has_staff_access());

create policy "Staff delete anime videos"
on storage.objects for delete to authenticated
using (bucket_id='anime-videos' and public.has_staff_access());

create policy "Users add own watch history"
on public.watch_history for insert to authenticated
with check (auth.uid()=user_id);

create policy "Users update own watch history"
on public.watch_history for update to authenticated
using (auth.uid()=user_id)
with check (auth.uid()=user_id);

create policy "Users delete own watch history"
on public.watch_history for delete to authenticated
using (auth.uid()=user_id);

create index if not exists anime_genres_genre_idx on public.anime_genres(genre_id,anime_id);
create index if not exists favorites_user_created_idx on public.favorites(user_id,created_at desc);

-- Promote the first Owner manually from the SQL Editor after registering:
-- update public.profiles set role='owner' where id=(select id from auth.users where email='YOUR_OWNER_EMAIL');
