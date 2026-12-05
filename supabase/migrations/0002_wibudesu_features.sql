-- WIBUDESU feature expansion. Apply after 0001_initial_schema.sql.
create table if not exists public.schedules (
  id uuid primary key default gen_random_uuid(),
  anime_id uuid not null references public.anime(id) on delete cascade,
  airing_day smallint not null check (airing_day between 0 and 6),
  airing_time time,
  timezone text not null default 'Asia/Jakarta',
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (anime_id, airing_day)
);
create table if not exists public.watch_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  anime_id uuid not null references public.anime(id) on delete cascade,
  episode_id uuid not null references public.episodes(id) on delete cascade,
  last_position_seconds integer not null default 0 check (last_position_seconds >= 0),
  watched_seconds integer not null default 0 check (watched_seconds >= 0),
  completed_at timestamptz,
  last_watched_at timestamptz not null default now(),
  unique (user_id, episode_id)
);
create table if not exists public.xp_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  episode_id uuid references public.episodes(id) on delete set null,
  event_type text not null check (event_type in ('watch_minute','episode_completed','anime_completed','admin_adjustment')),
  xp_amount integer not null check (xp_amount > 0),
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);
create index if not exists schedules_day_time_idx on public.schedules(airing_day,airing_time);
create index if not exists watch_history_user_recent_idx on public.watch_history(user_id,last_watched_at desc);
create index if not exists watch_history_anime_idx on public.watch_history(anime_id,last_watched_at desc);
create index if not exists xp_events_user_created_idx on public.xp_events(user_id,created_at desc);
alter table public.schedules enable row level security;
alter table public.watch_history enable row level security;
alter table public.xp_events enable row level security;
create policy "Published schedules are readable" on public.schedules for select using (
  exists(select 1 from public.anime a where a.id=anime_id and (a.visibility='public' or public.has_staff_access()))
);
create policy "Staff manage schedules" on public.schedules for all to authenticated using(public.has_staff_access()) with check(public.has_staff_access());
create policy "Users read own watch history" on public.watch_history for select to authenticated using(auth.uid()=user_id);
create policy "Users manage own watch history" on public.watch_history for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "Users read own XP events" on public.xp_events for select to authenticated using(auth.uid()=user_id);
revoke insert,update,delete on public.xp_events from anon,authenticated;
create or replace function public.level_for_xp(total_xp bigint)
returns integer language sql immutable as $$
  select greatest(1,floor(sqrt(greatest(total_xp,0)::numeric/100))::integer+1)
$$;
-- XP writes must be made by a trusted server endpoint after validating playback sessions.
