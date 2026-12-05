# WIBUDESU

Minimal, responsive anime streaming platform starter built with Next.js, Supabase and Tailwind CSS.

## Requirements
- Node.js 20.9+
- A Supabase project

## Run locally
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and publishable/anon key.
3. Apply `supabase/migrations/0001_initial_schema.sql` in Supabase SQL Editor (or use Supabase CLI migrations).
4. Start development server: `npm run dev`
5. Open `http://localhost:3000`.

## Important security notes
- Never put the Supabase `service_role` secret in a `NEXT_PUBLIC_` variable or browser code.
- The initial schema defaults every new account to `free`. Promote the first owner manually from the trusted Supabase SQL Editor after verifying the account ID.
- Do not build XP awarding by accepting arbitrary client-submitted watch duration. Add server-side validation and rate limits before enabling XP rewards.
- Before production, add authenticated server routes/actions for staff uploads, storage policies, premium entitlement checks, moderation, and secure watch-progress accounting.

## Current starter scope
- Responsive WIBUDESU homepage and navigation shell.
- Supabase SSR browser/server clients.
- Latest anime query with empty/error/configuration states.
- Initial relational schema and baseline RLS policies.

This is the foundation, not yet the complete streaming platform. Login, detail, player, admin and owner screens are the next implementation stages.
