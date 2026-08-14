-- Creator earnings financial ledger foundation.
-- Append-oriented ledger; amounts in integer cents.
-- Fulfillment is atomic via fulfill_paid_order (service_role only).

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.ledger_entry_type as enum (
  'sale',
  'reversal'
);

create type public.ledger_entry_status as enum (
  'pending',
  'available',
  'paid',
  'reversed'
);

create type public.payout_status as enum (
  'pending',
  'processing',
  'paid',
  'failed',
  'cancelled'
);

-- ---------------------------------------------------------------------------
-- Stripe Connect prep on profiles (identifiers only — no banking/PII)
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists stripe_connect_account_id text,
  add column if not exists stripe_connect_details_submitted boolean not null default false,
  add column if not exists stripe_connect_charges_enabled boolean not null default false,
  add column if not exists stripe_connect_payouts_enabled boolean not null default false;

create unique index if not exists profiles_stripe_connect_account_id_uidx
  on public.profiles (stripe_connect_account_id)
  where stripe_connect_account_id is not null;

-- ---------------------------------------------------------------------------
-- Financial ledger
-- ---------------------------------------------------------------------------
create table public.financial_ledger (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete restrict,
  order_item_id uuid not null references public.order_items (id) on delete restrict,
  guide_id uuid not null references public.guides (id) on delete restrict,
  creator_id uuid not null references public.profiles (id) on delete restrict,
  entry_type public.ledger_entry_type not null default 'sale',
  gross_amount_cents bigint not null check (gross_amount_cents >= 0),
  platform_fee_cents bigint not null check (platform_fee_cents >= 0),
  affiliate_commission_cents bigint not null default 0 check (affiliate_commission_cents >= 0),
  creator_amount_cents bigint not null check (creator_amount_cents >= 0),
  currency text not null,
  status public.ledger_entry_status not null default 'pending',
  affiliate_id uuid references public.profiles (id) on delete set null,
  affiliate_code text,
  available_at timestamptz,
  reverses_ledger_id uuid references public.financial_ledger (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint financial_ledger_currency_format check (currency ~ '^[A-Z]{3}$'),
  constraint financial_ledger_amounts_consistent check (
    creator_amount_cents + platform_fee_cents + affiliate_commission_cents
      = gross_amount_cents
  ),
  constraint financial_ledger_reversal_requires_original check (
    (entry_type = 'sale' and reverses_ledger_id is null)
    or (entry_type = 'reversal' and reverses_ledger_id is not null)
  )
);

-- Idempotency: one sale ledger row per order item.
create unique index financial_ledger_sale_order_item_uidx
  on public.financial_ledger (order_item_id)
  where entry_type = 'sale';

create index financial_ledger_creator_id_idx
  on public.financial_ledger (creator_id);

create index financial_ledger_creator_status_idx
  on public.financial_ledger (creator_id, status);

create index financial_ledger_order_id_idx
  on public.financial_ledger (order_id);

create index financial_ledger_created_at_idx
  on public.financial_ledger (creator_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Creator payout history (structure only — no fake rows)
-- ---------------------------------------------------------------------------
create table public.creator_payouts (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles (id) on delete restrict,
  amount_cents bigint not null check (amount_cents > 0),
  currency text not null,
  status public.payout_status not null default 'pending',
  stripe_transfer_id text unique,
  stripe_payout_id text,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  constraint creator_payouts_currency_format check (currency ~ '^[A-Z]{3}$')
);

create index creator_payouts_creator_id_idx
  on public.creator_payouts (creator_id);

create index creator_payouts_creator_created_at_idx
  on public.creator_payouts (creator_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Atomic fulfillment: paid order + purchases + ledger
-- Callable only by service_role. Holding days come from app config (not invented here).
-- ---------------------------------------------------------------------------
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
  v_gross bigint;
  v_platform_fee bigint;
  v_affiliate_commission bigint := 0;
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

  -- Purchases (idempotent via unique buyer_id, guide_id)
  insert into public.purchases (buyer_id, guide_id, order_id, order_item_id)
  select v_order.buyer_id, oi.guide_id, v_order.id, oi.id
  from public.order_items oi
  where oi.order_id = v_order.id
  on conflict (buyer_id, guide_id) do nothing;

  if v_holding <= 0 then
    v_status := 'available';
    v_available_at := now();
  else
    v_status := 'pending';
    v_available_at := now() + make_interval(days => v_holding);
  end if;

  -- Ledger sale rows (idempotent via partial unique index on order_item_id)
  for v_item in
    select * from public.order_items where order_id = v_order.id
  loop
    v_gross := v_item.unit_price_cents * v_item.quantity;
    -- Affiliate commission remains 0 until attribution exists.
    v_affiliate_commission := 0;
    v_platform_fee := (v_gross * v_order.platform_fee_bps) / 10000;
    v_creator_amount := v_gross - v_platform_fee - v_affiliate_commission;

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
      v_order.affiliate_id,
      v_order.affiliate_code,
      v_available_at
    )
    on conflict (order_item_id) where (entry_type = 'sale')
    do nothing;
  end loop;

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

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.financial_ledger enable row level security;
alter table public.creator_payouts enable row level security;

-- Creators may read only their own ledger rows. No INSERT/UPDATE/DELETE for authenticated.
create policy "Creators view own ledger entries"
  on public.financial_ledger
  for select
  to authenticated
  using (auth.uid() = creator_id);

create policy "Creators view own payouts"
  on public.creator_payouts
  for select
  to authenticated
  using (auth.uid() = creator_id);

grant select on public.financial_ledger to authenticated;
grant select on public.creator_payouts to authenticated;

-- Creators may read their own Connect identifier fields via existing profile SELECT policies.
-- No broad grants that allow creators to mutate financial tables.
revoke insert, update, delete on public.financial_ledger from authenticated;
revoke insert, update, delete on public.creator_payouts from authenticated;
