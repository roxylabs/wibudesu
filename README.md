# WIBUDESU

Anime streaming platform built with Next.js 15, React 19, and Supabase.

## Local setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Apply SQL migrations in order from `supabase/migrations` using Supabase SQL Editor or Supabase CLI.
5. Start development: `npm run dev`.

## Database migrations

- `0001_initial_schema.sql`: profiles, anime, episodes, genres, favorites, progress, comments, and base RLS.
- `0002_wibudesu_features.sql`: airing schedules, watch history, XP event ledger, and related indexes/RLS.

## Important security notes

- Never commit Supabase service-role credentials.
- Role, XP, and level changes must be performed by trusted server-side code, not browser input.
- Validate watch sessions on the server before awarding XP.
- Upload access must be checked server-side for Admin (Wibu Nolep) and Owner (Wibu Ultra).

## Current UI milestone

The home and schedule screens use a responsive dark-gray layout inspired by the supplied mobile reference. The mobile bottom navigation is present; unfinished sections display a clear in-app placeholder rather than a Next.js 404.
