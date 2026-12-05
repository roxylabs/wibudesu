-- WIBUDESU migration 0006: explicit API role grants.
-- Fixes PostgREST "permission denied for table ..." errors.
-- RLS policies from migrations 0001-0005 remain the authorization boundary.
-- Safe to run repeatedly.

begin;

grant usage on schema public to anon, authenticated;

-- Public catalog and profile reads (the existing RLS policies still filter rows).
grant select on table
  public.profiles,
  public.anime,
  public.episodes,
  public.genres,
  public.anime_genres,
  public.comments,
  public.schedules
to anon, authenticated;

-- Authenticated users may only access their own rows because of the existing RLS policies.
grant select, insert, update, delete on table
  public.favorites,
  public.watch_progress,
  public.watch_history
to authenticated;

-- XP is readable by its owner; writes stay server-only.
grant select on table public.xp_events to authenticated;

-- Staff operations are additionally restricted by has_staff_access() RLS policies.
grant insert, update, delete on table
  public.anime,
  public.episodes,
  public.genres,
  public.anime_genres,
  public.schedules
to authenticated;

-- Profile edits are limited to safe columns. Never grant role/stat columns to clients.
revoke insert, update, delete on table public.profiles from anon;
revoke insert, update, delete on table public.profiles from authenticated;
grant update (username, display_name, avatar_url, bio)
  on table public.profiles to authenticated;

-- Comments can be created/edited/deleted only according to the existing ownership/staff RLS rules.
grant insert, update, delete on table public.comments to authenticated;

-- Storage API grants; object policies restrict public reads and per-user/staff writes.
grant usage on schema storage to anon, authenticated;
grant select on table storage.buckets to anon, authenticated;
grant select on table storage.objects to anon, authenticated;
grant insert, update, delete on table storage.objects to authenticated;

commit;
