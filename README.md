# WIBUDESU

Mobile-first anime catalogue and streaming platform built with Next.js 15, React 19, and Supabase.

## Local setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Apply SQL migrations in order from `supabase/migrations` using Supabase SQL Editor or Supabase CLI.
5. Start development: `npm run dev`

## Supabase migrations

Run these files in order:

1. `0001_initial_schema.sql` — profiles, roles, anime, episodes, genres, favorites, progress, comments, and base RLS.
2. `0002_wibudesu_features.sql` — airing schedules, watch history, XP event ledger, indexes, and RLS.
3. `0003_storage_and_account_policies.sql` — public poster bucket, private video bucket, staff upload policies, and watch-history write policies.

After registering the Owner account, promote it from Supabase SQL Editor:

```sql
update public.profiles
set role = 'owner'
where id = (select id from auth.users where email = 'YOUR_OWNER_EMAIL');
```

Roles: `free` = Wibu Biasa, `premium` = Wibu Sepuh, `admin` = Wibu Nolep, `owner` = Wibu Ultra. Never allow users to change their own role.

## Current functional routes

- `/` home and latest public anime
- `/schedule` airing schedule
- `/search?q=...` anime title search
- `/genre` genre catalogue
- `/favorites` signed-in user's saved anime
- `/history` signed-in user's watch history
- `/profile` account and watch statistics
- `/login` and `/register` Supabase Auth
- `/admin` protected staff upload form for anime, poster, and first episode

## Security and media notes

- Keep Supabase service-role credentials out of browser code and Git.
- Supabase RLS is the enforcement layer for anime, profiles, favorites, and staff uploads.
- The anime poster bucket is public; the anime video bucket is private.
- Video playback via short-lived signed URLs, watch-time validation, XP awarding, premium billing, and owner role-management UI are follow-up implementation tasks.
- Admin and Owner roles are assigned only by a trusted operator in Supabase; the UI does not offer self-promotion.

## UI

Responsive graphite/dark interface, restrained blue accent, system sans-serif typography, and one mobile bottom navigation (no duplicate hamburger menu).
