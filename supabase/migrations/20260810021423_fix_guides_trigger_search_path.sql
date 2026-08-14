-- Fix mutable search_path security advisory on the guides updated_at trigger function.
create or replace function public.set_guides_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
