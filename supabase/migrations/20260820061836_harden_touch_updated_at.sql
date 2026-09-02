-- This only stamps NEW.updated_at, so it needs no elevated rights. Running it
-- as INVOKER and revoking EXECUTE keeps it off the public REST surface.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function public.touch_updated_at() from public, anon, authenticated;
