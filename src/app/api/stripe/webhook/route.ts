import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe/client";
import { getStripeWebhookSecret } from "@/lib/stripe/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { fulfillPaidOrderByCheckoutSession } from "@/lib/commerce/fulfillment";
import { ORDER_STATUS } from "@/lib/commerce/orderStatus";

export const runtime = "nodejs";

/**
 * POST /api/stripe/webhook
 * Authoritative payment confirmation. Signature must verify; events are idempotent.
 */
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    const stripe = getStripe();
    const webhookSecret = getStripeWebhookSecret();
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return NextResponse.json(
      { error: "Server misconfigured." },
      { status: 503 },
    );
  }

  // Idempotency: claim the event id before side effects.
  const { error: insertError } = await admin.from("stripe_webhook_events").insert({
    id: event.id,
    type: event.type,
  });

  if (insertError) {
    if (insertError.code === "23505") {
      return NextResponse.json({ received: true, duplicate: true });
    }
    return NextResponse.json({ error: "Could not record event." }, { status: 500 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.payment_status !== "paid" && session.mode === "payment") {
          break;
        }

        const paymentIntentId =
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id ?? null;

        // Prefer Stripe session money fields; never trust client metadata.
        const amountTotal =
          typeof session.amount_total === "number" ? session.amount_total : null;
        const sessionCurrency =
          typeof session.currency === "string" ? session.currency : null;

        const result = await fulfillPaidOrderByCheckoutSession(
          admin,
          session.id,
          paymentIntentId,
          amountTotal,
          sessionCurrency,
        );

        if (!result.success) {
          throw new Error(result.error);
        }
        break;
      }
      case "checkout.session.expired": {
        const session = event.data.object as Stripe.Checkout.Session;
        await admin
          .from("orders")
          .update({ status: ORDER_STATUS.CANCELLED })
          .eq("stripe_checkout_session_id", session.id)
          .eq("status", ORDER_STATUS.PENDING);
        break;
      }
      default:
        break;
    }
  } catch {
    await admin.from("stripe_webhook_events").delete().eq("id", event.id);
    return NextResponse.json({ error: "Processing failed." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
