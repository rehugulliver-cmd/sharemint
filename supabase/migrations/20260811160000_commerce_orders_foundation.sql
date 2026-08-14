-- Commerce foundation: orders, order_items, purchases, webhook idempotency.
-- Money is stored as integer minor units (cents). Guide catalogue prices remain
-- major-unit decimals; conversion happens only in trusted server code.
-- Affiliate columns are nullable placeholders — no affiliate logic yet.

create type public.order_status as enum (
  'pending',
  'paid',
  'failed',
  'cancelled',
  'refunded'
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles (id) on delete restrict,
  status public.order_status not null default 'pending',
  currency text not null,
  subtotal_cents bigint not null check (subtotal_cents >= 0),
  platform_fee_cents bigint not null check (platform_fee_cents >= 0),
  creator_amount_cents bigint not null check (creator_amount_cents >= 0),
  total_cents bigint not null check (total_cents >= 0),
  platform_fee_bps integer not null default 0 check (platform_fee_bps >= 0 and platform_fee_bps <= 10000),
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text,
  -- Future affiliate attribution (unused for now).
  affiliate_id uuid references public.profiles (id) on delete set null,
  affiliate_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_currency_format check (currency ~ '^[A-Z]{3}$'),
  constraint orders_totals_consistent check (
    total_cents = subtotal_cents
    and creator_amount_cents + platform_fee_cents = subtotal_cents
  )
);

create index orders_buyer_id_idx on public.orders (buyer_id);
create index orders_status_idx on public.orders (status);
create index orders_buyer_created_at_idx on public.orders (buyer_id, created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  guide_id uuid not null references public.guides (id) on delete restrict,
  creator_id uuid not null references public.profiles (id) on delete restrict,
  quantity integer not null default 1 check (quantity > 0),
  unit_price_cents bigint not null check (unit_price_cents >= 0),
  currency text not null,
  created_at timestamptz not null default now(),
  constraint order_items_currency_format check (currency ~ '^[A-Z]{3}$')
);

create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_guide_id_idx on public.order_items (guide_id);
create index order_items_creator_id_idx on public.order_items (creator_id);

-- Confirmed access after payment (or free grant). Unique per buyer/guide.
create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles (id) on delete cascade,
  guide_id uuid not null references public.guides (id) on delete restrict,
  order_id uuid not null references public.orders (id) on delete restrict,
  order_item_id uuid not null references public.order_items (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint purchases_buyer_guide_unique unique (buyer_id, guide_id)
);

create index purchases_buyer_id_idx on public.purchases (buyer_id);
create index purchases_guide_id_idx on public.purchases (guide_id);
create index purchases_buyer_created_at_idx on public.purchases (buyer_id, created_at desc);

-- Stripe event idempotency store (service-role only).
create table public.stripe_webhook_events (
  id text primary key,
  type text not null,
  processed_at timestamptz not null default now()
);

create or replace function public.set_orders_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger orders_set_updated_at
  before update on public.orders
  for each row
  execute function public.set_orders_updated_at();

-- RLS -----------------------------------------------------------------

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.purchases enable row level security;
alter table public.stripe_webhook_events enable row level security;

-- Buyers may read their own financial records only.
create policy "Buyers view own orders"
  on public.orders
  for select
  to authenticated
  using (auth.uid() = buyer_id);

-- Buyers may create their own pending checkout orders (server uses this path).
create policy "Buyers insert own pending orders"
  on public.orders
  for insert
  to authenticated
  with check (auth.uid() = buyer_id and status = 'pending');

-- Buyers may cancel/fail their own still-pending orders from cancel page.
create policy "Buyers update own pending orders"
  on public.orders
  for update
  to authenticated
  using (auth.uid() = buyer_id and status = 'pending')
  with check (auth.uid() = buyer_id and status in ('pending', 'cancelled', 'failed'));

create policy "Buyers view own order items"
  on public.order_items
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = order_id
        and o.buyer_id = auth.uid()
    )
  );

create policy "Buyers insert own pending order items"
  on public.order_items
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.orders o
      where o.id = order_id
        and o.buyer_id = auth.uid()
        and o.status = 'pending'
    )
  );

create policy "Buyers view own purchases"
  on public.purchases
  for select
  to authenticated
  using (auth.uid() = buyer_id);

-- No authenticated INSERT/UPDATE/DELETE on purchases or webhook events.
-- Fulfillment runs via service-role from the Stripe webhook / free-grant path.

grant select, insert, update on public.orders to authenticated;
grant select, insert on public.order_items to authenticated;
grant select on public.purchases to authenticated;

-- service_role bypasses RLS by default in Supabase; no broad grants to anon.
revoke all on public.stripe_webhook_events from anon, authenticated;
