-- WIBUDESU initial schema. Apply using Supabase SQL Editor or Supabase CLI.
create extension if not exists pgcrypto;

create type public.app_role as enum ('free', 'premium', 'admin', 'owner');
create type public.anime_visibility as enum ('draft', 'public', 'premium');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  bio text not null default '',
  role public.app_role not null default 'free',
  xp bigint not null default 0 check (xp >= 0),
  level integer not null default 1 check (level >= 1),
  total_watch_minutes bigint not null default 0 check (total_watch_minutes >= 0),
  total_episodes_watched integer not null default 0 check (total_episodes_watched >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.anime (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  synopsis text not null default '',
  poster_url text,
  banner_url text,
  status text not null default 'ongoing',
  type text not null default 'TV',
  release_year integer,
  visibility public.anime_visibility not null default 'draft',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.episodes (
  id uuid primary key default gen_random_uuid(),
  anime_id uuid not null references public.anime(id) on delete cascade,
  episode_number numeric(6,2) not null,
  title text,
  description text not null default '',
  video_url text,
  duration_seconds integer check (duration_seconds is null or duration_seconds > 0),
  is_premium boolean not null default false,
  created_at timestamptz not null default now(),
  unique (anime_id, episode_number)
);

create table public.genres (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique
);
create table public.anime_genres (
  anime_id uuid not null references public.anime(id) on delete cascade,
  genre_id uuid not null references public.genres(id) on delete cascade,
  primary key (anime_id, genre_id)
);
create table public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  anime_id uuid not null references public.anime(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, anime_id)
);
create table public.watch_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  episode_id uuid not null references public.episodes(id) on delete cascade,
  position_seconds integer not null default 0 check (position_seconds >= 0),
  watched_seconds integer not null default 0 check (watched_seconds >= 0),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, episode_id)
);
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  anime_id uuid not null references public.anime(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index anime_visibility_created_idx on public.anime (visibility, created_at desc);
create index anime_title_search_idx on public.anime using gin (to_tsvector('simple', title));
create index episodes_anime_number_idx on public.episodes (anime_id, episode_number);
create index comments_anime_created_idx on public.comments (anime_id, created_at desc);
create index watch_progress_user_updated_idx on public.watch_progress (user_id, updated_at desc);

-- Profile rows are created automatically when a user signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, display_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'username', ''), coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(new.email, '@', 1)));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

-- Role checks are performed in the database, not trusted from client input.
create or replace function public.current_app_role()
returns public.app_role language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = (select auth.uid())
$$;
create or replace function public.has_staff_access()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(public.current_app_role() in ('admin', 'owner'), false)
$$;

alter table public.profiles enable row level security;
alter table public.anime enable row level security;
alter table public.episodes enable row level security;
alter table public.genres enable row level security;
alter table public.anime_genres enable row level security;
alter table public.favorites enable row level security;
alter table public.watch_progress enable row level security;
alter table public.comments enable row level security;

create policy "Profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users update own safe profile fields" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
-- Sensitive columns (role, xp, level, counters) must only be changed by trusted server functions.
revoke update on public.profiles from authenticated;
grant update (username, display_name, avatar_url, bio) on public.profiles to authenticated;

create policy "Public anime visible to visitors" on public.anime for select using (visibility = 'public' or public.has_staff_access());
create policy "Staff insert anime" on public.anime for insert to authenticated with check (public.has_staff_access() and created_by = auth.uid());
create policy "Staff update anime" on public.anime for update to authenticated using (public.has_staff_access()) with check (public.has_staff_access());
create policy "Staff delete anime" on public.anime for delete to authenticated using (public.has_staff_access());

create policy "Episodes for visible anime" on public.episodes for select using (
  exists (select 1 from public.anime a where a.id = anime_id and (a.visibility = 'public' or public.has_staff_access()))
);
create policy "Staff manage episodes" on public.episodes for all to authenticated using (public.has_staff_access()) with check (public.has_staff_access());
create policy "Genres readable by all" on public.genres for select using (true);
create policy "Staff manage genres" on public.genres for all to authenticated using (public.has_staff_access()) with check (public.has_staff_access());
create policy "Anime genres readable by all" on public.anime_genres for select using (true);
create policy "Staff manage anime genres" on public.anime_genres for all to authenticated using (public.has_staff_access()) with check (public.has_staff_access());
create policy "Users read own favorites" on public.favorites for select to authenticated using (auth.uid() = user_id);
create policy "Users manage own favorites" on public.favorites for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users read own progress" on public.watch_progress for select to authenticated using (auth.uid() = user_id);
create policy "Users manage own progress" on public.watch_progress for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Comments readable by all" on public.comments for select using (true);
create policy "Users create own comments" on public.comments for insert to authenticated with check (auth.uid() = user_id);
create policy "Users update own comments or staff moderate" on public.comments for update to authenticated using (auth.uid() = user_id or public.has_staff_access()) with check (auth.uid() = user_id or public.has_staff_access());
create policy "Users delete own comments or staff moderate" on public.comments for delete to authenticated using (auth.uid() = user_id or public.has_staff_access());
