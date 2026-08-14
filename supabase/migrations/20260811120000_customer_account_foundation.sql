-- Customer account foundation: optional name fields + saved guides wishlist.
-- Profiles remain the single account row keyed to auth.users.id.
-- No separate customer table. No auth.users mutations.

alter table public.profiles
  add column if not exists first_name text,
  add column if not exists last_name text;

comment on column public.profiles.first_name is
  'Optional given name for account display; never used for authorization.';
comment on column public.profiles.last_name is
  'Optional family name for account display; never used for authorization.';

-- Saved / wishlist guides. Private to the owning user via RLS.
create table if not exists public.saved_guides (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  guide_id uuid not null references public.guides (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint saved_guides_user_guide_unique unique (user_id, guide_id)
);

create index if not exists saved_guides_user_id_idx on public.saved_guides (user_id);
create index if not exists saved_guides_guide_id_idx on public.saved_guides (guide_id);
create index if not exists saved_guides_user_created_at_idx
  on public.saved_guides (user_id, created_at desc);

alter table public.saved_guides enable row level security;

-- Least-privilege own-row policies only. No authenticated-wide selects.
create policy "Users can view own saved guides"
  on public.saved_guides
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own saved guides"
  on public.saved_guides
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can delete own saved guides"
  on public.saved_guides
  for delete
  to authenticated
  using (auth.uid() = user_id);

grant select, insert, delete on public.saved_guides to authenticated;
-- anon deliberately has no privileges on saved_guides.
