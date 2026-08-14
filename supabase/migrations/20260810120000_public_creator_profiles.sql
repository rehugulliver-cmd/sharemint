-- Public Creator Profiles
-- The `profiles` table RLS policy only allows a user to read their own row
-- (`auth.uid() = id`), which is correct for private profile data but blocks
-- the public marketplace from ever displaying *other* creators' names.
--
-- This view exposes a minimal, public-safe subset (id + display name only —
-- never email or other private fields) for creators who have activated
-- creator features. It is owned by the migration role, which owns
-- `public.profiles` and is therefore exempt from its RLS policies, so the
-- view itself becomes the sole gate on what's publicly visible.

-- Deliberately relies on the default `security_invoker = off` behaviour so
-- the view runs as its (table-owning) creator rather than the querying role.
create view public.public_creator_profiles
as
select
  id,
  nullif(trim(coalesce(username, '')), '') as display_name
from public.profiles
where creator_enabled = true;

grant select on public.public_creator_profiles to anon, authenticated;
