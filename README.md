# Wardrobe

A private catalogue of everything you own to wear. Photograph a garment, tag it,
and find it again. Built as a PWA, so it installs to a phone home screen and runs
full screen without an app store.

<img src="public/icon-192.png" alt="" width="72" height="72">

## What it does

- **Email + password accounts** — every wardrobe is private to its owner
- **Add items from the phone camera** — photos are downscaled in the browser
  before upload, so a 4 MB camera shot lands around 200 KB
- **Catalogue** — name, category, colour, season, brand, size, cost, notes
- **Browse, search and filter** — by text (name / brand / colour), category and season
- **Installable** — "Add to Home Screen" gives it its own icon and a standalone window

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, Server Actions) |
| UI | React 19, Tailwind CSS v4 |
| Database & auth | Supabase (Postgres + Auth + Storage) |
| Hosting | Vercel |

## Running locally

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase values
npm run dev
```

`.env.local` needs:

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → Data API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys |

Both are safe in the browser; row-level security is what protects the data, not
key secrecy.

## How the data is protected

- `public.items` has RLS enabled with per-operation policies keyed on
  `auth.uid() = user_id`. A signed-in user cannot read, update or delete another
  user's rows, and cannot insert a row claiming someone else's `user_id`.
- Photos live in a **private** storage bucket under `<user_id>/<uuid>.jpg`.
  Storage policies scope every operation to the first path segment, and the app
  renders them through short-lived signed URLs.
- Server Actions are reachable by direct POST, so each one re-checks the session
  rather than trusting the caller.

## Project layout

```
src/
  app/
    login/            sign in / create account
    auth/confirm/     email confirmation landing (token_hash and PKCE)
    auth/signout/
    wardrobe/         grid, search and filters
    wardrobe/new/     add an item
    wardrobe/[id]/    edit or delete an item
    wardrobe/actions.ts  server actions (create / update / delete)
    manifest.ts       PWA manifest
  components/         ItemForm, PhotoInput, ItemCard, Filters, AppHeader
  lib/
    supabase/         browser and server clients
    items.ts          batch signing of photo URLs
    types.ts          categories, seasons, colour swatches
  proxy.ts            session refresh + route protection
```

## Not built yet

The schema already carries `times_worn` and `last_worn_at` for a later pass.
Outfit building, wear logging, laundry state, cost-per-wear and packing lists
are all still to come.
