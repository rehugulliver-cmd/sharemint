-- ShareMint CRITICAL security remediation
-- Awaiting explicit approval before apply.
--
-- Fixes:
-- 1) Freeze order_items INSERT for authenticated (trusted checkout only)
-- 2) Freeze orders INSERT/UPDATE for authenticated (trusted server only)
-- 3) Harden profiles INSERT against role/privilege escalation
-- 4) Bind guides.pdf_path to creator_id/guide_id prefix; hide pdf_path from public
-- 5) Enforce publish readiness on status→published
-- 6) Harden fulfill_paid_order (single trusted item; consistency checks)
-- 7) Revoke excess table grants (TRUNCATE/DELETE/etc.)
-- 8) Revoke EXECUTE on trigger-only SECURITY DEFINER helpers from anon/authenticated

-- =============================================================================
-- 1–2. Commerce: remove buyer write access to orders / order_items
-- =============================================================================

drop policy if exists "Buyers insert own pending order items" on public.order_items;
drop policy if exists "Buyers insert own pending orders" on public.orders;
drop policy if exists "Buyers update own pending orders" on public.orders;

-- Authenticated buyers retain SELECT only.
revoke all on public.orders from anon, authenticated;
revoke all on public.order_items from anon, authenticated;
revoke all on public.purchases from anon, authenticated;

grant select on public.orders to authenticated;
grant select on public.order_items to authenticated;
grant select on public.purchases to authenticated;

-- service_role retains full access (bypasses RLS).

-- =============================================================================
-- 3. Profiles: safe INSERT defaults + expand privileged-column protection
-- =============================================================================

-- Force privileged fields on INSERT (client cannot choose admin/suspension/Connect).
create or replace function public.protect_profile_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Always normalize privileged fields for non-service-role inserts.
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    new.role := 'user';
    new.creator_status := 'active';
    new.stripe_connect_account_id := null;
    new.stripe_connect_details_submitted := false;
    new.stripe_connect_charges_enabled := false;
    new.stripe_connect_payouts_enabled := false;
    -- Self-serve activation remains via UPDATE later; signup cannot opt in here.
    new.creator_enabled := false;
    new.affiliate_enabled := false;
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_protect_insert on public.profiles;
create trigger profiles_protect_insert
  before insert on public.profiles
  for each row
  execute function public.protect_profile_insert();

-- Keep existing UPDATE protector; ensure it still blocks role/status/Connect.
create or replace function public.protect_profile_privileged_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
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

  if old.creator_status = 'suspended' and new.creator_enabled is distinct from false then
    raise exception 'Creator account is suspended';
  end if;

  return new;
end;
$$;

-- Deduplicate INSERT policies (keep the public-role policy used by signup).
drop policy if exists "Users can insert their own profile" on public.profiles;
-- Ensure the remaining insert policy exists (id must equal auth.uid()).
drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

revoke all on function public.protect_profile_insert() from public, anon, authenticated;
revoke all on function public.protect_profile_privileged_columns() from public, anon, authenticated;
grant execute on function public.protect_profile_insert() to postgres, service_role;
grant execute on function public.protect_profile_privileged_columns() to postgres, service_role;

-- =============================================================================
-- 4. Guide PDF path integrity + hide private paths from public SELECT
-- =============================================================================

create or replace function public.protect_guide_storage_and_publish()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Path ownership: pdf/thumbnail must live under creator_id/guide_id/
  -- Reject traversal, absolute paths, and empty filenames after the prefix.
  if new.pdf_path is not null then
    if new.pdf_path ~ '(\.\.|\\|^\s*$)'
       or new.pdf_path ~ '^/'
       or new.pdf_path !~ ('^' || new.creator_id::text || '/' || new.id::text || '/[^/]+')
    then
      raise exception 'Invalid guide PDF storage path';
    end if;
  end if;

  if new.thumbnail_path is not null then
    if new.thumbnail_path ~ '(\.\.|\\|^\s*$)'
       or new.thumbnail_path ~ '^/'
       or new.thumbnail_path !~ ('^' || new.creator_id::text || '/' || new.id::text || '/[^/]+')
    then
      raise exception 'Invalid guide thumbnail storage path';
    end if;
  end if;

  -- Admin suspension fields: only service_role (existing protector may also run)
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    if tg_op = 'UPDATE' then
      if new.admin_suspended is distinct from old.admin_suspended
        or new.admin_suspended_at is distinct from old.admin_suspended_at
        or new.admin_suspension_reason is distinct from old.admin_suspension_reason
      then
        raise exception 'Cannot modify admin suspension fields';
      end if;
    end if;
  end if;

  -- Publish readiness: transitioning into published requires complete assets
  if new.status = 'published'
     and (tg_op = 'INSERT' or old.status is distinct from 'published')
  then
    if new.title is null or length(trim(new.title)) = 0 then
      raise exception 'Cannot publish: title required';
    end if;
    if new.description is null or length(trim(new.description)) = 0 then
      raise exception 'Cannot publish: description required';
    end if;
    if new.category is null or length(trim(new.category)) = 0 then
      raise exception 'Cannot publish: category required';
    end if;
    if new.price is null or new.price < 0 then
      raise exception 'Cannot publish: valid price required';
    end if;
    if new.currency is null or new.currency !~ '^[A-Z]{3}$' then
      raise exception 'Cannot publish: currency required';
    end if;
    if new.pdf_path is null or length(trim(new.pdf_path)) = 0 then
      raise exception 'Cannot publish: PDF required';
    end if;
    if new.thumbnail_path is null or length(trim(new.thumbnail_path)) = 0 then
      raise exception 'Cannot publish: thumbnail required';
    end if;
    if new.admin_suspended = true then
      raise exception 'Cannot publish: guide is admin-suspended';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists guides_protect_storage_and_publish on public.guides;
create trigger guides_protect_storage_and_publish
  before insert or update on public.guides
  for each row
  execute function public.protect_guide_storage_and_publish();

-- Replace older admin-fields-only trigger if present (logic merged above).
drop trigger if exists guides_protect_admin_fields on public.guides;

revoke all on function public.protect_guide_storage_and_publish() from public, anon, authenticated;
revoke all on function public.protect_guide_admin_fields() from public, anon, authenticated;
grant execute on function public.protect_guide_storage_and_publish() to postgres, service_role;

-- Public marketplace view WITHOUT pdf_path / private implementation details.
-- SECURITY DEFINER (default) so anon/authenticated can read published rows
-- after the broad public SELECT policy on guides is removed. Columns exclude
-- pdf_path, affiliate_commission_bps, admin_suspended, and affiliate_enabled.
-- Suspended guides are filtered in WHERE (not exposed as a selectable column).
drop view if exists public.marketplace_guides;
create view public.marketplace_guides as
select
  id,
  creator_id,
  title,
  slug,
  short_description,
  description,
  category,
  price,
  currency,
  status,
  thumbnail_path,
  published_at,
  created_at
from public.guides
where status = 'published'
  and admin_suspended = false;

grant select on public.marketplace_guides to anon, authenticated;

-- Remove broad public SELECT on base guides (exposed pdf_path).
drop policy if exists "Public can view published guides" on public.guides;

-- Creators still see own guides (including pdf_path) via existing policy.
-- Marketplace / affiliate / buyer catalogue reads use marketplace_guides.

-- Tighten guides table grants: anon has no base-table access; authenticated
-- retains SELECT/INSERT/UPDATE for creator RLS (no DELETE/TRUNCATE).
revoke all on table public.guides from anon;
revoke all on table public.guides from authenticated;
grant select, insert, update on table public.guides to authenticated;

-- Profiles: drop TRUNCATE/DELETE for client roles (keep select/insert/update).
revoke all on table public.profiles from anon;
revoke all on table public.profiles from authenticated;
grant select, insert, update on table public.profiles to authenticated;
-- Signup may briefly use anon JWT edge cases; insert still allowed via policy
-- for authenticated sessions after signUp. Keep anon with no table grants.

-- =============================================================================
-- 5–6. Fulfillment hardening (single-item checkout invariant + consistency)
-- =============================================================================

create or replace function public.fulfill_paid_order(
  p_order_id uuid,
  p_stripe_payment_intent_id text default null,
  p_stripe_checkout_session_id text default null,
  p_holding_days integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item public.order_items%rowtype;
  v_guide public.guides%rowtype;
  v_item_count integer;
  v_gross bigint;
  v_platform_fee bigint;
  v_affiliate_commission bigint;
  v_creator_amount bigint;
  v_status public.ledger_entry_status;
  v_available_at timestamptz;
  v_holding integer;
  v_already_paid boolean := false;
begin
  if p_holding_days is null or p_holding_days < 0 then
    v_holding := 0;
  else
    v_holding := p_holding_days;
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    return jsonb_build_object('success', false, 'error', 'Order not found.');
  end if;

  if v_order.status = 'paid' then
    v_already_paid := true;
  elsif v_order.status <> 'pending' then
    return jsonb_build_object(
      'success', false,
      'error', format('Order cannot be fulfilled from status "%s".', v_order.status)
    );
  else
    update public.orders
    set
      status = 'paid',
      stripe_payment_intent_id = coalesce(
        p_stripe_payment_intent_id,
        stripe_payment_intent_id
      ),
      stripe_checkout_session_id = coalesce(
        p_stripe_checkout_session_id,
        stripe_checkout_session_id
      )
    where id = v_order.id
      and status = 'pending';

    select * into v_order from public.orders where id = p_order_id;
  end if;

  select count(*) into v_item_count
  from public.order_items
  where order_id = v_order.id;

  -- Current ShareMint checkout is single-guide. Extra items are treated as
  -- tampering and block fulfillment.
  if v_item_count <> 1 then
    return jsonb_build_object(
      'success', false,
      'error', 'Order composition is invalid.'
    );
  end if;

  select * into v_item
  from public.order_items
  where order_id = v_order.id
  limit 1;

  select * into v_guide
  from public.guides
  where id = v_item.guide_id;

  if not found then
    return jsonb_build_object('success', false, 'error', 'Guide not found for order item.');
  end if;

  if v_item.creator_id is distinct from v_guide.creator_id then
    return jsonb_build_object('success', false, 'error', 'Order item creator mismatch.');
  end if;

  if v_item.unit_price_cents * v_item.quantity is distinct from v_order.total_cents then
    return jsonb_build_object('success', false, 'error', 'Order amount mismatch.');
  end if;

  if v_order.subtotal_cents is distinct from v_order.total_cents then
    return jsonb_build_object('success', false, 'error', 'Order totals inconsistent.');
  end if;

  if (v_order.creator_amount_cents + v_order.platform_fee_cents + v_order.affiliate_commission_cents)
     is distinct from v_order.subtotal_cents
  then
    return jsonb_build_object('success', false, 'error', 'Order allocation inconsistent.');
  end if;

  -- Path integrity for downloadable asset (when present).
  if v_guide.pdf_path is not null then
    if v_guide.pdf_path ~ '(\.\.|\\|^\s*$)'
       or v_guide.pdf_path ~ '^/'
       or v_guide.pdf_path !~ ('^' || v_guide.creator_id::text || '/' || v_guide.id::text || '/[^/]+')
    then
      return jsonb_build_object('success', false, 'error', 'Guide file path is invalid.');
    end if;
  end if;

  insert into public.purchases (buyer_id, guide_id, order_id, order_item_id)
  values (v_order.buyer_id, v_item.guide_id, v_order.id, v_item.id)
  on conflict (buyer_id, guide_id) do nothing;

  if v_holding <= 0 then
    v_status := 'available';
    v_available_at := now();
  else
    v_status := 'pending';
    v_available_at := now() + make_interval(days => v_holding);
  end if;

  v_gross := v_order.subtotal_cents;
  v_platform_fee := v_order.platform_fee_cents;
  v_affiliate_commission := v_order.affiliate_commission_cents;
  v_creator_amount := v_order.creator_amount_cents;

  insert into public.financial_ledger (
    order_id,
    order_item_id,
    guide_id,
    creator_id,
    entry_type,
    gross_amount_cents,
    platform_fee_cents,
    affiliate_commission_cents,
    creator_amount_cents,
    currency,
    status,
    affiliate_id,
    affiliate_code,
    affiliate_link_id,
    affiliate_commission_bps,
    available_at
  )
  values (
    v_order.id,
    v_item.id,
    v_item.guide_id,
    v_item.creator_id,
    'sale',
    v_gross,
    v_platform_fee,
    v_affiliate_commission,
    v_creator_amount,
    v_item.currency,
    v_status,
    v_item.affiliate_id,
    v_item.affiliate_code,
    v_item.affiliate_link_id,
    v_item.affiliate_commission_bps,
    v_available_at
  )
  on conflict (order_item_id) where (entry_type = 'sale')
  do nothing;

  return jsonb_build_object(
    'success', true,
    'already_fulfilled', v_already_paid,
    'order_id', v_order.id
  );
end;
$$;

revoke all on function public.fulfill_paid_order(uuid, text, text, integer) from public;
revoke all on function public.fulfill_paid_order(uuid, text, text, integer) from anon, authenticated;
grant execute on function public.fulfill_paid_order(uuid, text, text, integer) to service_role;

-- =============================================================================
-- 7. Revoke excess grants on legacy / sensitive tables
-- =============================================================================

revoke all on table public.affiliates from anon, authenticated;
revoke all on table public.sales from anon, authenticated;

-- Keep RLS-enabled SELECT-only where product still needs it; no writes.
-- (Legacy tables are unused by current app — no grants restored.)

revoke all on table public.financial_ledger from anon, authenticated;
grant select on table public.financial_ledger to authenticated;
-- Existing creator SELECT policy remains the access gate.

revoke all on table public.admin_audit_log from anon, authenticated;
revoke all on table public.stripe_webhook_events from anon, authenticated;

-- Affiliate earnings RPCs: authenticated only (not anon).
revoke all on function public.get_my_affiliate_earnings() from public, anon;
revoke all on function public.get_my_affiliate_link_stats() from public, anon;
grant execute on function public.get_my_affiliate_earnings() to authenticated;
grant execute on function public.get_my_affiliate_link_stats() to authenticated;
