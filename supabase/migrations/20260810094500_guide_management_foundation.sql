-- Guide Management Foundation
-- Adds the columns, constraints, indexes, and RLS policies needed to support
-- the Draft -> Published -> Archived guide lifecycle. Applied directly to the
-- Sharemint Supabase project (muhjhhbsgzuiljdjnksv) via the Supabase MCP
-- `apply_migration` tool; mirrored here for version control.
--
-- The `guides` table pre-existed with a minimal, legacy shape:
--   id, creator_id, title, description, price, file_url, thumbnail, created_at
-- The table had zero rows at migration time, so columns were safely renamed
-- rather than duplicated.

-- 1. Guide status enum
create type public.guide_status as enum ('draft', 'published', 'archived');

-- 2. Rename legacy columns to storage-ready names
alter table public.guides rename column thumbnail to thumbnail_path;
alter table public.guides rename column file_url to pdf_path;

-- 3. Add missing guide-management columns
alter table public.guides
  add column if not exists slug text,
  add column if not exists short_description text,
  add column if not exists category text,
  add column if not exists currency text not null default 'USD',
  add column if not exists status public.guide_status not null default 'draft',
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists published_at timestamptz,
  add column if not exists archived_at timestamptz;

-- 4. Ownership must always be set; a guide can never be orphaned
alter table public.guides
  alter column creator_id set not null;

-- Data integrity constraints
alter table public.guides
  add constraint guides_price_nonnegative check (price is null or price >= 0);

alter table public.guides
  add constraint guides_currency_format check (currency ~ '^[A-Z]{3}$');

alter table public.guides
  add constraint guides_slug_key unique (slug);

-- 5. Indexes for creator-scoped and status-scoped queries
create index if not exists guides_creator_id_idx on public.guides (creator_id);
create index if not exists guides_status_idx on public.guides (status);
create index if not exists guides_creator_status_idx on public.guides (creator_id, status);

-- 6. Keep updated_at current automatically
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

drop trigger if exists guides_set_updated_at on public.guides;
create trigger guides_set_updated_at
  before update on public.guides
  for each row
  execute function public.set_guides_updated_at();

-- 7. Replace legacy, overly-broad RLS policies with secure, status-aware ones.
-- The previous "Anyone can view guides" policy (USING (true)) exposed drafts
-- and archived guides to unauthenticated users; it is removed below.
drop policy if exists "Anyone can view guides" on public.guides;
drop policy if exists "Creators can insert guides" on public.guides;
drop policy if exists "Creators can update own guides" on public.guides;
-- No DELETE policy is recreated: guides are archived, never hard-deleted,
-- so no client role should be able to issue a DELETE against this table.
drop policy if exists "Creators can delete own guides" on public.guides;

create policy "Public can view published guides"
  on public.guides
  for select
  to anon, authenticated
  using (status = 'published');

create policy "Creators can view own guides"
  on public.guides
  for select
  to authenticated
  using (auth.uid() = creator_id);

create policy "Creators can insert own guides"
  on public.guides
  for insert
  to authenticated
  with check (
    auth.uid() = creator_id
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.creator_enabled = true
    )
  );

create policy "Creators can update own guides"
  on public.guides
  for update
  to authenticated
  using (auth.uid() = creator_id)
  with check (auth.uid() = creator_id);
