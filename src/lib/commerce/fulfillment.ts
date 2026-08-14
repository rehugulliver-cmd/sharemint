import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/types/supabase";
import { ORDER_STATUS } from "./orderStatus";
import { getEarningsHoldingDays } from "./settlement";
import { assertGuidePdfPath } from "@/lib/storage/paths";
import { assertStripeSessionMatchesOrder } from "./money";

export { assertStripeSessionMatchesOrder } from "./money";

type AdminClient = SupabaseClient<Database>;

export type FulfillOrderResult =
  | { success: true; alreadyFulfilled: boolean }
  | { success: false; error: string };

type FulfillRpcResult = {
  success?: boolean;
  already_fulfilled?: boolean;
  order_id?: string;
  error?: string;
};

/**
 * App-layer fulfillment guards before calling the DB RPC.
 * Blocks obvious tampering even if RLS is still permissive.
 */
export async function assertOrderSafeToFulfill(
  admin: AdminClient,
  orderId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { data: order, error: orderError } = await admin
    .from("orders")
    .select(
      "id, status, total_cents, subtotal_cents, platform_fee_cents, affiliate_commission_cents, creator_amount_cents",
    )
    .eq("id", orderId)
    .maybeSingle();

  if (orderError || !order) {
    return { ok: false, error: "Order not found." };
  }

  if (
    order.status !== ORDER_STATUS.PENDING &&
    order.status !== ORDER_STATUS.PAID
  ) {
    return {
      ok: false,
      error: `Order cannot be fulfilled from status "${order.status}".`,
    };
  }

  const { data: items, error: itemsError } = await admin
    .from("order_items")
    .select("id, guide_id, creator_id, quantity, unit_price_cents")
    .eq("order_id", orderId);

  if (itemsError) {
    return { ok: false, error: "Could not load order items." };
  }

  // Current checkout is single-guide only.
  if (!items || items.length !== 1) {
    return { ok: false, error: "Order composition is invalid." };
  }

  const item = items[0]!;
  const lineTotal = item.unit_price_cents * item.quantity;
  if (lineTotal !== order.total_cents || order.subtotal_cents !== order.total_cents) {
    return { ok: false, error: "Order amount mismatch." };
  }

  if (
    order.creator_amount_cents +
      order.platform_fee_cents +
      order.affiliate_commission_cents !==
    order.subtotal_cents
  ) {
    return { ok: false, error: "Order allocation inconsistent." };
  }

  const { data: guide } = await admin
    .from("guides")
    .select("id, creator_id, pdf_path")
    .eq("id", item.guide_id)
    .maybeSingle();

  if (!guide) {
    return { ok: false, error: "Guide not found for order item." };
  }

  if (guide.creator_id !== item.creator_id) {
    return { ok: false, error: "Order item creator mismatch." };
  }

  if (
    guide.pdf_path &&
    !assertGuidePdfPath(guide.pdf_path, guide.creator_id, guide.id)
  ) {
    return { ok: false, error: "Guide file path is invalid." };
  }

  return { ok: true };
}

/**
 * Marks an order paid, grants purchase access, and writes financial ledger
 * rows in one database transaction (RPC). Idempotent.
 */
export async function fulfillPaidOrder(
  admin: AdminClient,
  orderId: string,
  options?: {
    stripePaymentIntentId?: string | null;
    stripeCheckoutSessionId?: string | null;
  },
): Promise<FulfillOrderResult> {
  const safety = await assertOrderSafeToFulfill(admin, orderId);
  if (!safety.ok) {
    return { success: false, error: safety.error };
  }

  let holdingDays = 0;
  try {
    holdingDays = getEarningsHoldingDays();
  } catch {
    return {
      success: false,
      error: "Earnings settlement configuration is invalid.",
    };
  }

  const { data, error } = await admin.rpc("fulfill_paid_order", {
    p_order_id: orderId,
    p_stripe_payment_intent_id: options?.stripePaymentIntentId ?? undefined,
    p_stripe_checkout_session_id: options?.stripeCheckoutSessionId ?? undefined,
    p_holding_days: holdingDays,
  });

  if (error) {
    return { success: false, error: "Failed to fulfill order." };
  }

  const payload = parseRpcResult(data);
  if (!payload?.success) {
    return {
      success: false,
      error: payload?.error ?? "Failed to fulfill order.",
    };
  }

  return {
    success: true,
    alreadyFulfilled: Boolean(payload.already_fulfilled),
  };
}

function parseRpcResult(data: Json | null): FulfillRpcResult | null {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return null;
  }
  return data as FulfillRpcResult;
}

export async function fulfillPaidOrderByCheckoutSession(
  admin: AdminClient,
  checkoutSessionId: string,
  paymentIntentId: string | null,
  expectedAmountTotal: number | null,
  expectedCurrency: string | null = null,
): Promise<FulfillOrderResult> {
  const { data: order, error } = await admin
    .from("orders")
    .select("id, status, total_cents, currency")
    .eq("stripe_checkout_session_id", checkoutSessionId)
    .maybeSingle();

  if (error || !order) {
    return { success: false, error: "Order not found for checkout session." };
  }

  if (
    order.status !== ORDER_STATUS.PENDING &&
    order.status !== ORDER_STATUS.PAID
  ) {
    return {
      success: false,
      error: `Order cannot be fulfilled from status "${order.status}".`,
    };
  }

  const moneyCheck = assertStripeSessionMatchesOrder({
    amountTotal: expectedAmountTotal,
    currency: expectedCurrency,
    orderTotalCents: order.total_cents,
    orderCurrency: order.currency,
  });
  if (!moneyCheck.ok) {
    return { success: false, error: moneyCheck.error };
  }

  return fulfillPaidOrder(admin, order.id, {
    stripeCheckoutSessionId: checkoutSessionId,
    stripePaymentIntentId: paymentIntentId,
  });
}
