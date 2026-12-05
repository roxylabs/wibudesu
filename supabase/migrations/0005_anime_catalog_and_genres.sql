-- WIBUDESU anime catalog support.
-- Apply after migrations 0001-0004. Safe to run repeatedly.

begin;

create extension if not exists pg_trgm;

-- Genres shown by the Genre page and used when tagging anime.
insert into public.genres (name, slug) values
 ('Action','action'),
 ('Adventure','adventure'),
 ('Comedy','comedy'),
 ('Drama','drama'),
 ('Fantasy','fantasy'),
 ('Romance','romance'),
 ('Slice of Life','slice-of-life'),
 ('Sci-Fi','sci-fi'),
 ('Mystery','mystery'),
 ('Horror','horror'),
 ('Supernatural','supernatural'),
 ('School','school'),
 ('Sports','sports'),
 ('Isekai','isekai'),
 ('Thriller','thriller'),
 ('Music','music'),
 ('Historical','historical'),
 ('Mecha','mecha')
on conflict (slug) do update set name=excluded.name;

-- The app searches with ILIKE, so add an index suited to that query.
create index if not exists anime_title_trgm_idx
  on public.anime using gin (title gin_trgm_ops);
create index if not exists anime_public_latest_idx
  on public.anime (created_at desc)
  where visibility='public';
create index if not exists episodes_anime_number_idx
  on public.episodes (anime_id, episode_number);
create index if not exists anime_genres_genre_idx
  on public.anime_genres (genre_id, anime_id);

-- Public catalog reads are limited to published public titles.
-- Premium titles remain accessible only to staff until a premium entitlement
-- check is added to the application and its RLS policy.
drop policy if exists "Public anime visible to visitors" on public.anime;
create policy "Public anime visible to visitors"
on public.anime for select
using (visibility='public' or public.has_staff_access());

commit;
