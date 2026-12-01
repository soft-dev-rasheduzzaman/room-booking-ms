# RoomSync: Secure University Room Booking (CSE_WIZARDS)

WebFusion Hackathon 2.0, PU Cyber Security Club.
Stack: Next.js 16 + Supabase (Postgres, Auth, RLS) + Cloudflare Workers (OpenNext).

## Features
- Split-screen login and register with password strength meter
- Room finder with day picker and live availability timeline per room
- Booking dialog with clash warning, My bookings with tabs and cancel
- Admin dashboard: decision queue, usage chart, activity log, manage rooms
- Separate User and Admin roles (server-side checks in middleware, pages and actions + Postgres RLS)
- Room search and filters (type, name, capacity) with booked time slots
- Booking requests (pending / approved / rejected / cancelled)
- Double-booking blocked in the database (exclusion constraint on room + time range)
- Admin approve/reject panel, My Bookings with cancel
- Security: RLS on every table, login rate limiting, input validation, audit log of admin actions

## Setup
1. Supabase SQL Editor: run `supabase/01_schema.sql`, then `supabase/02_trigger_and_rooms.sql`.
2. Authentication > Providers > Email: turn off "Confirm email".
3. Create users admin@, student1@, student2@, club@pu.edu.bd, then run `supabase/03_seed_bookings.sql`.
4. Copy `.env.example` to `.env.local` and fill in the Supabase URL and anon key.
5. `npm install && npm run dev`

## Deploy to Cloudflare
```bash
npx wrangler login
npm run deploy
```
`NEXT_PUBLIC_*` values are read at build time, so `.env.local` must exist when you run `npm run deploy`.

## Team
| Member | Work |
|---|---|
| (fill in) | database, auth, booking logic, security |
| Nafisa Ahmed | UI pages, My Bookings, admin UI, docs |
