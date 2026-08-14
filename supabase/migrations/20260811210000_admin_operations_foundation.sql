-- Admin / operations foundation.
-- Hardens privileged profile columns, adds creator/guide suspension,
-- content reports, and an append-only admin audit log.

-- ---------------------------------------------------------------------------
-- Profiles: role + creator_status
-- ---------------------------------------------------------------------------
-- Existing legacy default was 'buyer' (unused by app). Normalize to user|admin.
update public.profiles
set role = 'user'
where role is null or role not in ('user', 'admin');

alter table public.profiles
  alter column role set default 'user';

alter table public.profiles
  drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check check (role in ('user', 'admin'));

alter table public.profiles
  add column if not exists creator_status text not null default 'active';

alter table public.profiles
  drop constraint if exists profiles_creator_status_check;

alter table public.profiles
  add constraint profiles_creator_status_check
    check (creator_status in ('active', 'suspended'));

comment on column public.profiles.role is
  'Application role: user | admin. Never user-self-assignable.';
comment on column public.profiles.creator_status is
  'Creator capability status: active | suspended. Admin-controlled.';

create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists profiles_creator_status_idx on public.profiles (creator_status);
create index if not exists profiles_creator_enabled_idx
  on public.profiles (creator_enabled)
  where creator_enabled = true;
create index if not exists profiles_affiliate_enabled_idx
  on public.profiles (affiliate_enabled)
  where affiliate_enabled = true;
create index if not exists profiles_created_at_idx on public.profiles (created_at desc);

-- Prevent authenticated users from escalating privileged columns.
create or replace function public.protect_profile_privileged_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Service role may change privileged fields (admin operations / Connect).
  if coalesce(auth.jwt() ->> 'role', '') = 'service_role' then
    return new;
  end if;

  if new.role is distinct from old.role then
    raise exception 'Cannot modify profile role';
  end if;

  if new.creator_status is distinct from old.creator_status then
    raise exception 'Cannot modify creator status';
  end if;

  if new.stripe_connect_account_id is distinct from old.stripe_connect_account_id
    or new.stripe_connect_details_submitted is distinct from old.stripe_connect_details_submitted
    or new.stripe_connect_charges_enabled is distinct from old.stripe_connect_charges_enabled
    or new.stripe_connect_payouts_enabled is distinct from old.stripe_connect_payouts_enabled
  then
    raise exception 'Cannot modify Stripe Connect fields';
  end if;

  -- Suspended creators cannot re-enable creator features themselves.
  if old.creator_status = 'suspended' and new.creator_enabled is distinct from false then
    raise exception 'Creator account is suspended';
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_protect_privileged_columns on public.profiles;
create trigger profiles_protect_privileged_columns
  before update on public.profiles
  for each row
  execute function public.protect_profile_privileged_columns();

-- Tighten UPDATE policy with with_check (ownership).
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- Guides: admin suspension (orthogonal to draft/published/archived)
-- ---------------------------------------------------------------------------
alter table public.guides
  add column if not exists admin_suspended boolean not null default false,
  add column if not exists admin_suspended_at timestamptz,
  add column if not exists admin_suspension_reason text;

comment on column public.guides.admin_suspended is
  'When true, guide is hidden from marketplace and not purchasable (admin action).';

create index if not exists guides_admin_suspended_idx
  on public.guides (admin_suspended)
  where admin_suspended = true;
create index if not exists guides_status_created_at_idx
  on public.guides (status, created_at desc);
create index if not exists guides_creator_id_status_idx
  on public.guides (creator_id, status);

create or replace function public.protect_guide_admin_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.jwt() ->> 'role', '') = 'service_role' then
    return new;
  end if;

  if new.admin_suspended is distinct from old.admin_suspended
    or new.admin_suspended_at is distinct from old.admin_suspended_at
    or new.admin_suspension_reason is distinct from old.admin_suspension_reason
  then
    raise exception 'Cannot modify admin suspension fields';
  end if;

  return new;
end;
$$;

drop trigger if exists guides_protect_admin_fields on public.guides;
create trigger guides_protect_admin_fields
  before update on public.guides
  for each row
  execute function public.protect_guide_admin_fields();

-- Public marketplace visibility: published AND not admin-suspended.
drop policy if exists "Public can view published guides" on public.guides;
create policy "Public can view published guides"
  on public.guides
  for select
  to anon, authenticated
  using (status = 'published' and admin_suspended = false);

-- Suspended creators cannot mutate guides (view remains allowed).
drop policy if exists "Creators can update own guides" on public.guides;
create policy "Creators can update own guides"
  on public.guides
  for update
  to authenticated
  using (
    auth.uid() = creator_id
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.creator_enabled = true
        and p.creator_status = 'active'
    )
  )
  with check (
    auth.uid() = creator_id
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.creator_enabled = true
        and p.creator_status = 'active'
    )
  );

drop policy if exists "Creators can insert own guides" on public.guides;
create policy "Creators can insert own guides"
  on public.guides
  for insert
  to authenticated
  with check (
    auth.uid() = creator_id
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.creator_enabled = true
        and p.creator_status = 'active'
    )
  );

-- Public creator listing excludes suspended creators.
create or replace view public.public_creator_profiles as
select
  id,
  nullif(trim(coalesce(username, '')), '') as display_name
from public.profiles
where creator_enabled = true
  and creator_status = 'active';

grant select on public.public_creator_profiles to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Content reports
-- ---------------------------------------------------------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  guide_id uuid not null references public.guides (id) on delete cascade,
  reason text not null,
  description text,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references public.profiles (id) on delete set null,
  resolution_note text,
  constraint reports_reason_check check (
    reason in (
      'inappropriate',
      'copyright',
      'misleading',
      'prohibited',
      'other'
    )
  ),
  constraint reports_status_check check (
    status in ('open', 'reviewing', 'resolved', 'dismissed')
  ),
  constraint reports_description_length check (
    description is null or char_length(description) <= 2000
  )
);

create index if not exists reports_status_created_at_idx
  on public.reports (status, created_at desc);
create index if not exists reports_guide_id_idx on public.reports (guide_id);
create index if not exists reports_reporter_id_idx on public.reports (reporter_id);

alter table public.reports enable row level security;

create policy "Users insert own reports"
  on public.reports
  for insert
  to authenticated
  with check (auth.uid() = reporter_id);

create policy "Users view own reports"
  on public.reports
  for select
  to authenticated
  using (auth.uid() = reporter_id);

-- No user UPDATE/DELETE — status changes are service_role (admin) only.
grant select, insert on public.reports to authenticated;
revoke update, delete on public.reports from authenticated;
revoke all on public.reports from anon;

-- ---------------------------------------------------------------------------
-- Admin audit log (append-only; no authenticated access)
-- ---------------------------------------------------------------------------
create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles (id) on delete restrict,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint admin_audit_log_action_length check (char_length(action) <= 120),
  constraint admin_audit_log_entity_type_length check (char_length(entity_type) <= 80)
);

create index if not exists admin_audit_log_created_at_idx
  on public.admin_audit_log (created_at desc);
create index if not exists admin_audit_log_admin_id_idx
  on public.admin_audit_log (admin_id);
create index if not exists admin_audit_log_entity_idx
  on public.admin_audit_log (entity_type, entity_id);

alter table public.admin_audit_log enable row level security;

-- No policies for authenticated/anon — only service_role bypasses RLS.
revoke all on public.admin_audit_log from anon, authenticated;
grant all on public.admin_audit_log to service_role;

-- Helpful commerce indexes for admin lists
create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_created_at_idx on public.orders (status, created_at desc);
create index if not exists orders_buyer_id_idx on public.orders (buyer_id);
create index if not exists financial_ledger_created_at_idx
  on public.financial_ledger (created_at desc);
create index if not exists financial_ledger_status_idx
  on public.financial_ledger (status);
