-- Affiliate marketplace foundation.
-- Distinguishes profiles.affiliate_enabled (user can affiliate)
-- from guides.affiliate_enabled (guide can be promoted).

-- ---------------------------------------------------------------------------
-- Guide-level affiliate settings
-- ---------------------------------------------------------------------------
alter table public.guides
  add column if not exists affiliate_enabled boolean not null default false,
  add column if not exists affiliate_commission_bps integer
    check (
      affiliate_commission_bps is null
      or (affiliate_commission_bps >= 0 and affiliate_commission_bps <= 10000)
    );

comment on column public.guides.affiliate_enabled is
  'When true, affiliates may promote this published guide.';
comment on column public.guides.affiliate_commission_bps is
  'Optional per-guide commission in basis points; null uses platform default.';

-- ---------------------------------------------------------------------------
-- Affiliate links (one active link per affiliate+guide)
-- ---------------------------------------------------------------------------
create table public.affiliate_links (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references public.profiles (id) on delete cascade,
  guide_id uuid not null references public.guides (id) on delete cascade,
  code text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint affiliate_links_code_format check (code ~ '^[A-Za-z0-9_-]{8,32}$'),
  constraint affiliate_links_affiliate_guide_unique unique (affiliate_id, guide_id),
  constraint affiliate_links_code_unique unique (code)
);

create index affiliate_links_affiliate_id_idx on public.affiliate_links (affiliate_id);
create index affiliate_links_guide_id_idx on public.affiliate_links (guide_id);
create index affiliate_links_code_idx on public.affiliate_links (code);

create or replace function public.set_affiliate_links_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger affiliate_links_set_updated_at
  before update on public.affiliate_links
  for each row
  execute function public.set_affiliate_links_updated_at();

-- ---------------------------------------------------------------------------
-- Referral clicks (distinct from conversions). Minimal fields only.
-- ---------------------------------------------------------------------------
create table public.affiliate_clicks (
  id uuid primary key default gen_random_uuid(),
  affiliate_link_id uuid not null references public.affiliate_links (id) on delete cascade,
  affiliate_id uuid not null references public.profiles (id) on delete cascade,
  guide_id uuid not null references public.guides (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index affiliate_clicks_affiliate_id_idx on public.affiliate_clicks (affiliate_id);
create index affiliate_clicks_guide_id_idx on public.affiliate_clicks (guide_id);
create index affiliate_clicks_link_id_idx on public.affiliate_clicks (affiliate_link_id);
create index affiliate_clicks_created_at_idx on public.affiliate_clicks (affiliate_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Order / order_item attribution (multi-item ready)
-- ---------------------------------------------------------------------------
alter table public.orders
  add column if not exists affiliate_commission_cents bigint not null default 0
    check (affiliate_commission_cents >= 0);

alter table public.orders
  drop constraint if exists orders_totals_consistent;

alter table public.orders
  add constraint orders_totals_consistent check (
    total_cents = subtotal_cents
    and creator_amount_cents + platform_fee_cents + affiliate_commission_cents
      = subtotal_cents
  );

alter table public.order_items
  add column if not exists affiliate_id uuid references public.profiles (id) on delete set null,
  add column if not exists affiliate_link_id uuid references public.affiliate_links (id) on delete set null,
  add column if not exists affiliate_code text,
  add column if not exists affiliate_commission_bps integer not null default 0
    check (affiliate_commission_bps >= 0 and affiliate_commission_bps <= 10000),
  add column if not exists affiliate_commission_cents bigint not null default 0
    check (affiliate_commission_cents >= 0);

create index order_items_affiliate_id_idx on public.order_items (affiliate_id);
create index order_items_affiliate_link_id_idx on public.order_items (affiliate_link_id);

-- Ledger: store frozen commission bps for auditability
alter table public.financial_ledger
  add column if not exists affiliate_link_id uuid references public.affiliate_links (id) on delete set null,
  add column if not exists affiliate_commission_bps integer not null default 0
    check (affiliate_commission_bps >= 0 and affiliate_commission_bps <= 10000);

create index financial_ledger_affiliate_id_idx
  on public.financial_ledger (affiliate_id)
  where affiliate_id is not null;

-- ---------------------------------------------------------------------------
-- Replace fulfill_paid_order to use frozen order/item affiliate amounts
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

  select count(*) into v_item_count
  from public.order_items
  where order_id = v_order.id;

  for v_item in
    select * from public.order_items where order_id = v_order.id
  loop
    v_gross := v_item.unit_price_cents * v_item.quantity;

    if v_item_count = 1 then
      -- Prefer frozen order totals for single-item checkouts.
      v_platform_fee := v_order.platform_fee_cents;
      v_affiliate_commission := v_order.affiliate_commission_cents;
      v_creator_amount := v_order.creator_amount_cents;
    else
      v_affiliate_commission := v_item.affiliate_commission_cents;
      v_platform_fee := (v_gross * v_order.platform_fee_bps) / 10000;
      v_creator_amount := v_gross - v_platform_fee - v_affiliate_commission;
    end if;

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
alter table public.affiliate_links enable row level security;
alter table public.affiliate_clicks enable row level security;

-- Affiliates manage only their own links.
create policy "Affiliates view own links"
  on public.affiliate_links
  for select
  to authenticated
  using (auth.uid() = affiliate_id);

create policy "Affiliates insert own links"
  on public.affiliate_links
  for insert
  to authenticated
  with check (
    auth.uid() = affiliate_id
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.affiliate_enabled = true
    )
  );

create policy "Affiliates update own links"
  on public.affiliate_links
  for update
  to authenticated
  using (auth.uid() = affiliate_id)
  with check (auth.uid() = affiliate_id);

-- No delete policy — soft-deactivate via active=false instead.

create policy "Affiliates view own clicks"
  on public.affiliate_clicks
  for select
  to authenticated
  using (auth.uid() = affiliate_id);

-- Clicks are inserted only by trusted server (service_role). No authenticated INSERT.

grant select, insert, update on public.affiliate_links to authenticated;
grant select on public.affiliate_clicks to authenticated;
revoke insert, update, delete on public.affiliate_clicks from authenticated;
revoke delete on public.affiliate_links from authenticated;

-- Affiliate earnings without granting broad financial_ledger SELECT.
create or replace function public.get_my_affiliate_earnings()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_clicks bigint := 0;
  v_conversions bigint := 0;
  v_gross bigint := 0;
  v_pending bigint := 0;
  v_available bigint := 0;
  v_paid bigint := 0;
  v_total bigint := 0;
  v_currency text := 'NZD';
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  select count(*) into v_clicks
  from public.affiliate_clicks
  where affiliate_id = v_uid;

  select
    count(*) filter (where entry_type = 'sale'),
    coalesce(sum(gross_amount_cents) filter (where entry_type = 'sale'), 0),
    coalesce(sum(affiliate_commission_cents) filter (where entry_type = 'sale' and status = 'pending'), 0),
    coalesce(sum(affiliate_commission_cents) filter (where entry_type = 'sale' and status = 'available'), 0),
    coalesce(sum(affiliate_commission_cents) filter (where entry_type = 'sale' and status = 'paid'), 0),
    coalesce(sum(affiliate_commission_cents) filter (where entry_type = 'sale'), 0),
    coalesce(max(currency) filter (where entry_type = 'sale'), 'NZD')
  into
    v_conversions, v_gross, v_pending, v_available, v_paid, v_total, v_currency
  from public.financial_ledger
  where affiliate_id = v_uid;

  return jsonb_build_object(
    'clicks', v_clicks,
    'conversions', v_conversions,
    'gross_sales_referred_cents', v_gross,
    'pending_commission_cents', v_pending,
    'available_commission_cents', v_available,
    'paid_commission_cents', v_paid,
    'total_commission_cents', v_total,
    'currency', v_currency
  );
end;
$$;

create or replace function public.get_my_affiliate_link_stats()
returns table (
  affiliate_link_id uuid,
  conversions bigint,
  earnings_cents bigint
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  return query
  select
    fl.affiliate_link_id,
    count(*)::bigint as conversions,
    coalesce(sum(fl.affiliate_commission_cents), 0)::bigint as earnings_cents
  from public.financial_ledger fl
  where fl.affiliate_id = v_uid
    and fl.entry_type = 'sale'
    and fl.affiliate_link_id is not null
  group by fl.affiliate_link_id;
end;
$$;

revoke all on function public.get_my_affiliate_earnings() from public;
revoke all on function public.get_my_affiliate_link_stats() from public;
grant execute on function public.get_my_affiliate_earnings() to authenticated;
grant execute on function public.get_my_affiliate_link_stats() to authenticated;
