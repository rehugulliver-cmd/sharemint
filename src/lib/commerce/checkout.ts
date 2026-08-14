import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { SITE_URL } from "@/lib/branding";
import { getStripe } from "@/lib/stripe/client";
import { isStripeConfigured } from "@/lib/stripe/env";
import {
  isValidCurrencyCode,
  majorUnitsToCents,
  normalizeCurrency,
} from "./money";
import { calculateSaleAllocation } from "./allocation";
import { getPlatformFeeBps } from "./platformFee";
import { ORDER_STATUS } from "./orderStatus";
import { fulfillPaidOrder } from "./fulfillment";
import { CHECKOUT_CANCEL_PATH, CHECKOUT_SUCCESS_PATH } from "@/lib/routes";
import { resolveReferralForCheckout } from "@/lib/affiliate/attribution";

export type CheckoutRequestBody = {
  guideId?: unknown;
  // Intentionally ignored if present — never trust client pricing.
  price?: unknown;
  currency?: unknown;
  creatorId?: unknown;
};

export type CheckoutSuccess =
  | {
      ok: true;
      alreadyOwned: true;
      message: string;
      redirectUrl: string;
    }
  | {
      ok: true;
      alreadyOwned: false;
      orderId: string;
      checkoutUrl: string | null;
      freeGrant: boolean;
    };

export type CheckoutFailure = {
  ok: false;
  code:
    | "unauthenticated"
    | "invalid_request"
    | "guide_not_found"
    | "guide_not_published"
    | "already_owned"
    | "stripe_unavailable"
    | "server_misconfigured"
    | "checkout_failed";
  message: string;
};

export type CheckoutResult = CheckoutSuccess | CheckoutFailure;

/**
 * Creates a pending order from trusted DB pricing and starts Stripe Checkout
 * (or immediately fulfills free guides). Browser may send only `{ guideId }`.
 *
 * Order / order_item writes use the service role so buyers never need
 * authenticated INSERT/UPDATE on commerce tables.
 */
export async function createCheckoutSession(
  body: CheckoutRequestBody,
): Promise<CheckoutResult> {
  const guideId = typeof body.guideId === "string" ? body.guideId.trim() : "";
  if (!guideId) {
    return {
      ok: false,
      code: "invalid_request",
      message: "A guide is required to start checkout.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      code: "unauthenticated",
      message: "Sign in to purchase this guide.",
    };
  }

  if (!isAdminClientConfigured()) {
    return {
      ok: false,
      code: "server_misconfigured",
      message: "Purchases are temporarily unavailable. Please try again later.",
    };
  }

  const admin = createAdminClient();

  const { data: existingPurchase } = await supabase
    .from("purchases")
    .select("id")
    .eq("buyer_id", user.id)
    .eq("guide_id", guideId)
    .maybeSingle();

  if (existingPurchase) {
    return {
      ok: true,
      alreadyOwned: true,
      message: "You already own this guide.",
      redirectUrl: "/dashboard/purchases",
    };
  }

  // Load catalogue pricing via service role (authoritative; not client-filtered).
  const { data: guide, error: guideError } = await admin
    .from("guides")
    .select(
      "id, title, slug, price, currency, status, creator_id, short_description, admin_suspended",
    )
    .eq("id", guideId)
    .maybeSingle();

  if (guideError || !guide) {
    return {
      ok: false,
      code: "guide_not_found",
      message: "This guide could not be found.",
    };
  }

  if (guide.status !== "published" || guide.admin_suspended) {
    return {
      ok: false,
      code: "guide_not_published",
      message: "This guide is not available for purchase.",
    };
  }

  if (guide.price === null || guide.price === undefined) {
    return {
      ok: false,
      code: "guide_not_published",
      message: "This guide is not available for purchase.",
    };
  }

  const currency = normalizeCurrency(guide.currency);
  if (!isValidCurrencyCode(currency)) {
    return {
      ok: false,
      code: "checkout_failed",
      message: "This guide has an invalid currency configuration.",
    };
  }

  let unitPriceCents: number;
  try {
    unitPriceCents = majorUnitsToCents(Number(guide.price));
  } catch {
    return {
      ok: false,
      code: "checkout_failed",
      message: "This guide has an invalid price configuration.",
    };
  }

  const platformFeeBps = getPlatformFeeBps();

  const referral = await resolveReferralForCheckout({
    guideId: guide.id,
    buyerId: user.id,
    creatorId: guide.creator_id,
  });

  let allocation;
  try {
    allocation = calculateSaleAllocation({
      grossAmountCents: unitPriceCents,
      platformFeeBps,
      affiliateCommissionBps: referral?.commissionBps ?? 0,
      currency,
    });
  } catch {
    return {
      ok: false,
      code: "checkout_failed",
      message: "This guide has an invalid price configuration.",
    };
  }

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      buyer_id: user.id,
      status: ORDER_STATUS.PENDING,
      currency: allocation.currency,
      subtotal_cents: allocation.grossAmountCents,
      platform_fee_cents: allocation.platformFeeCents,
      affiliate_commission_cents: allocation.affiliateCommissionCents,
      creator_amount_cents: allocation.creatorAmountCents,
      total_cents: allocation.grossAmountCents,
      platform_fee_bps: platformFeeBps,
      affiliate_id: referral?.affiliateId ?? null,
      affiliate_code: referral?.code ?? null,
    })
    .select("id")
    .single();

  if (orderError || !order) {
    return {
      ok: false,
      code: "checkout_failed",
      message: "We couldn't start checkout. Please try again.",
    };
  }

  const { data: orderItem, error: itemError } = await admin
    .from("order_items")
    .insert({
      order_id: order.id,
      guide_id: guide.id,
      creator_id: guide.creator_id,
      quantity: 1,
      unit_price_cents: allocation.grossAmountCents,
      currency: allocation.currency,
      affiliate_id: referral?.affiliateId ?? null,
      affiliate_link_id: referral?.affiliateLinkId ?? null,
      affiliate_code: referral?.code ?? null,
      affiliate_commission_bps: referral?.commissionBps ?? 0,
      affiliate_commission_cents: allocation.affiliateCommissionCents,
    })
    .select("id")
    .single();

  if (itemError || !orderItem) {
    await admin
      .from("orders")
      .update({ status: ORDER_STATUS.FAILED })
      .eq("id", order.id)
      .eq("status", ORDER_STATUS.PENDING);

    return {
      ok: false,
      code: "checkout_failed",
      message: "We couldn't start checkout. Please try again.",
    };
  }

  if (unitPriceCents === 0) {
    const fulfill = await fulfillPaidOrder(admin, order.id);
    if (!fulfill.success) {
      return {
        ok: false,
        code: "checkout_failed",
        message: "We couldn't complete this free guide claim. Please try again.",
      };
    }

    return {
      ok: true,
      alreadyOwned: false,
      orderId: order.id,
      checkoutUrl: null,
      freeGrant: true,
    };
  }

  if (!isStripeConfigured()) {
    await admin
      .from("orders")
      .update({ status: ORDER_STATUS.CANCELLED })
      .eq("id", order.id)
      .eq("status", ORDER_STATUS.PENDING);

    return {
      ok: false,
      code: "stripe_unavailable",
      message:
        "Checkout is not configured yet. Stripe test credentials are required.",
    };
  }

  try {
    const stripe = getStripe();
    const successUrl = `${SITE_URL}${CHECKOUT_SUCCESS_PATH}?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${SITE_URL}${CHECKOUT_CANCEL_PATH}?order_id=${order.id}`;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: order.id,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: currency.toLowerCase(),
            unit_amount: unitPriceCents,
            product_data: {
              name: guide.title,
              description: guide.short_description?.slice(0, 200) || undefined,
              metadata: {
                guide_id: guide.id,
              },
            },
          },
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        order_id: order.id,
        guide_id: guide.id,
        buyer_id: user.id,
      },
      payment_intent_data: {
        metadata: {
          order_id: order.id,
          guide_id: guide.id,
          buyer_id: user.id,
        },
      },
    });

    if (!session.url) {
      throw new Error("Stripe session missing URL");
    }

    const { error: sessionUpdateError } = await admin
      .from("orders")
      .update({ stripe_checkout_session_id: session.id })
      .eq("id", order.id)
      .eq("status", ORDER_STATUS.PENDING);

    if (sessionUpdateError) {
      throw new Error("Failed to attach Stripe session to order");
    }

    return {
      ok: true,
      alreadyOwned: false,
      orderId: order.id,
      checkoutUrl: session.url,
      freeGrant: false,
    };
  } catch {
    await admin
      .from("orders")
      .update({ status: ORDER_STATUS.FAILED })
      .eq("id", order.id)
      .eq("status", ORDER_STATUS.PENDING);

    return {
      ok: false,
      code: "checkout_failed",
      message: "We couldn't start Stripe Checkout. Please try again.",
    };
  }
}
