import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "./requireAdmin";
import { ADMIN_PAGE_SIZE } from "./constants";

export type AdminOrderListItem = {
  id: string;
  status: string;
  totalCents: number;
  currency: string;
  createdAt: string;
  buyerId: string;
  buyerLabel: string;
  guideTitles: string[];
  creatorLabels: string[];
};

export async function listAdminOrders(input: {
  page?: number;
  status?: string;
}): Promise<{
  orders: AdminOrderListItem[];
  total: number;
  page: number;
  totalPages: number;
}> {
  await requireAdmin();
  const admin = createAdminClient();
  const page = Math.max(1, input.page ?? 1);
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  const to = from + ADMIN_PAGE_SIZE - 1;

  let query = admin
    .from("orders")
    .select("id, status, total_cents, currency, created_at, buyer_id", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (
    input.status === "pending" ||
    input.status === "paid" ||
    input.status === "failed" ||
    input.status === "cancelled" ||
    input.status === "refunded"
  ) {
    query = query.eq("status", input.status);
  }

  const { data, count, error } = await query;
  if (error) {
    throw new Error("Failed to load orders.");
  }

  const orders = data ?? [];
  const orderIds = orders.map((o) => o.id);
  const buyerIds = Array.from(new Set(orders.map((o) => o.buyer_id)));

  const buyerLabels: Record<string, string> = {};
  if (buyerIds.length > 0) {
    const { data: buyers } = await admin
      .from("profiles")
      .select("id, username, email")
      .in("id", buyerIds);
    for (const b of buyers ?? []) {
      buyerLabels[b.id] = b.username?.trim() || b.email?.trim() || b.id.slice(0, 8);
    }
  }

  const itemsByOrder = new Map<
    string,
    { titles: string[]; creators: Set<string> }
  >();

  if (orderIds.length > 0) {
    const { data: items } = await admin
      .from("order_items")
      .select("order_id, guide_id, creator_id, guide:guides(title)")
      .in("order_id", orderIds);

    const creatorIds = Array.from(
      new Set((items ?? []).map((i) => i.creator_id).filter(Boolean)),
    );
    const creatorNames: Record<string, string> = {};
    if (creatorIds.length > 0) {
      const { data: creators } = await admin
        .from("profiles")
        .select("id, username, email")
        .in("id", creatorIds);
      for (const c of creators ?? []) {
        creatorNames[c.id] =
          c.username?.trim() || c.email?.trim() || c.id.slice(0, 8);
      }
    }

    for (const item of items ?? []) {
      const entry = itemsByOrder.get(item.order_id) ?? {
        titles: [],
        creators: new Set<string>(),
      };
      const guideRaw = item.guide as
        | { title: string }
        | { title: string }[]
        | null;
      const guide = Array.isArray(guideRaw) ? guideRaw[0] : guideRaw;
      if (guide?.title) entry.titles.push(guide.title);
      if (item.creator_id) {
        entry.creators.add(creatorNames[item.creator_id] ?? item.creator_id.slice(0, 8));
      }
      itemsByOrder.set(item.order_id, entry);
    }
  }

  const total = count ?? 0;
  return {
    orders: orders.map((o) => {
      const items = itemsByOrder.get(o.id);
      return {
        id: o.id,
        status: o.status,
        totalCents: o.total_cents,
        currency: o.currency,
        createdAt: o.created_at,
        buyerId: o.buyer_id,
        buyerLabel: buyerLabels[o.buyer_id] ?? o.buyer_id.slice(0, 8),
        guideTitles: items?.titles ?? [],
        creatorLabels: items ? Array.from(items.creators) : [],
      };
    }),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)),
  };
}

export async function getAdminOrderDetail(orderId: string) {
  await requireAdmin();
  const admin = createAdminClient();

  const { data: order } = await admin
    .from("orders")
    .select(
      "id, status, currency, subtotal_cents, platform_fee_cents, affiliate_commission_cents, creator_amount_cents, total_cents, platform_fee_bps, affiliate_id, affiliate_code, buyer_id, created_at",
    )
    .eq("id", orderId)
    .maybeSingle();

  if (!order) return null;

  const { data: items } = await admin
    .from("order_items")
    .select(
      "id, guide_id, creator_id, quantity, unit_price_cents, currency, affiliate_id, affiliate_link_id, affiliate_code, affiliate_commission_bps, affiliate_commission_cents, guide:guides(title, slug)",
    )
    .eq("order_id", orderId);

  const { data: ledger } = await admin
    .from("financial_ledger")
    .select(
      "id, entry_type, status, gross_amount_cents, platform_fee_cents, affiliate_commission_cents, creator_amount_cents, currency, affiliate_id, affiliate_code, affiliate_commission_bps, order_item_id, created_at",
    )
    .eq("order_id", orderId)
    .order("created_at", { ascending: true });

  const { data: buyer } = await admin
    .from("profiles")
    .select("id, username, email")
    .eq("id", order.buyer_id)
    .maybeSingle();

  return {
    order,
    items: items ?? [],
    ledger: ledger ?? [],
    buyerLabel: buyer?.username?.trim() || buyer?.email?.trim() || order.buyer_id.slice(0, 8),
  };
}
