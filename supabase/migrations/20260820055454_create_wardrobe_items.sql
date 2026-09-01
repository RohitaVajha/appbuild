-- Clothing items, one row per garment, owned by a single user.
create table if not exists public.items (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  name         text not null check (char_length(btrim(name)) between 1 and 120),
  category     text not null default 'other'
                 check (category in ('top','bottom','dress','outerwear','footwear','accessory','other')),
  color        text check (color is null or char_length(color) <= 40),
  season       text not null default 'all'
                 check (season in ('all','summer','winter','monsoon')),
  brand        text check (brand is null or char_length(brand) <= 60),
  size         text check (size is null or char_length(size) <= 20),
  cost         numeric(10,2) check (cost is null or cost >= 0),
  notes        text check (notes is null or char_length(notes) <= 2000),
  image_path   text,
  -- Reserved for wear tracking (phase 3); written by nothing yet.
  times_worn   integer not null default 0 check (times_worn >= 0),
  last_worn_at date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists items_user_created_idx on public.items (user_id, created_at desc);
create index if not exists items_user_category_idx on public.items (user_id, category);

-- Keep updated_at honest.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists items_touch_updated_at on public.items;
create trigger items_touch_updated_at
  before update on public.items
  for each row execute function public.touch_updated_at();

-- A user may only ever see or touch their own garments.
alter table public.items enable row level security;

drop policy if exists items_select_own on public.items;
create policy items_select_own on public.items
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists items_insert_own on public.items;
create policy items_insert_own on public.items
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists items_update_own on public.items;
create policy items_update_own on public.items
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists items_delete_own on public.items;
create policy items_delete_own on public.items
  for delete to authenticated using ((select auth.uid()) = user_id);
