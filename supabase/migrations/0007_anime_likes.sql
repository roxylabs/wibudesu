-- WIBUDESU episode likes.
begin;
create table if not exists public.anime_likes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  anime_id uuid not null references public.anime(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, anime_id)
);
create index if not exists anime_likes_anime_idx on public.anime_likes (anime_id);
alter table public.anime_likes enable row level security;
drop policy if exists "Anime likes readable by everyone" on public.anime_likes;
create policy "Anime likes readable by everyone" on public.anime_likes for select using (true);
drop policy if exists "Users manage own anime likes" on public.anime_likes;
create policy "Users manage own anime likes" on public.anime_likes for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select on public.anime_likes to anon, authenticated;
grant insert, delete on public.anime_likes to authenticated;
commit;
