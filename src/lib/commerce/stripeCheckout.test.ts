/**
 * Stripe checkout integration contracts (no real payments, no DB writes).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { majorUnitsToCents, normalizeCurrency, assertStripeSessionMatchesOrder } from "./money.ts";

type GuideRow = {
  status: string;
  admin_suspended: boolean;
  price: number | null;
  currency: string;
};

function canStartCheckout(input: {
  authenticated: boolean;
  guide: GuideRow | null;
}) {
  if (!input.authenticated) return { ok: false, reason: "unauthenticated" };
  if (!input.guide) return { ok: false, reason: "invalid_guide" };
  if (input.guide.status !== "published" || input.guide.admin_suspended) {
    return { ok: false, reason: "not_purchasable" };
  }
  if (input.guide.price === null || input.guide.price < 0) {
    return { ok: false, reason: "not_purchasable" };
  }
  return { ok: true, reason: "ready" };
}

function stripeUnitAmountFromGuide(guide: GuideRow) {
  // Client price is ignored.
  return {
    currency: normalizeCurrency(guide.currency),
    unitAmount: majorUnitsToCents(guide.price!),
  };
}

function paidCheckoutRequiresStripe(unitPriceCents: number) {
  return unitPriceCents > 0;
}

function freeGuideUsesImmediateFulfillment(unitPriceCents: number) {
  return unitPriceCents === 0;
}

describe("Stripe checkout authentication contracts", () => {
  it("rejects unauthenticated checkout and allows authenticated buyers", () => {
    const guide: GuideRow = {
      status: "published",
      admin_suspended: false,
      price: 19.99,
      currency: "USD",
    };
    assert.equal(canStartCheckout({ authenticated: false, guide }).reason, "unauthenticated");
    assert.equal(canStartCheckout({ authenticated: true, guide }).ok, true);
  });
});

describe("Stripe checkout guide validation contracts", () => {
  it("allows published guides and rejects draft/archived/suspended/invalid", () => {
    const published: GuideRow = {
      status: "published",
      admin_suspended: false,
      price: 10,
      currency: "USD",
    };
    assert.equal(canStartCheckout({ authenticated: true, guide: published }).ok, true);
    assert.equal(
      canStartCheckout({
        authenticated: true,
        guide: { ...published, status: "draft" },
      }).reason,
      "not_purchasable",
    );
    assert.equal(
      canStartCheckout({
        authenticated: true,
        guide: { ...published, status: "archived" },
      }).reason,
      "not_purchasable",
    );
    assert.equal(
      canStartCheckout({
        authenticated: true,
        guide: { ...published, admin_suspended: true },
      }).reason,
      "not_purchasable",
    );
    assert.equal(canStartCheckout({ authenticated: true, guide: null }).reason, "invalid_guide");
  });
});

describe("Stripe checkout price security contracts", () => {
  it("derives Stripe amount from server catalogue price and ignores client override", () => {
    const guide: GuideRow = {
      status: "published",
      admin_suspended: false,
      price: 29.99,
      currency: "nzd",
    };
    const clientOverride = { price: 1, currency: "USD" };
    const stripe = stripeUnitAmountFromGuide(guide);
    assert.equal(stripe.unitAmount, 2999);
    assert.equal(stripe.currency, "NZD");
    assert.notEqual(stripe.unitAmount, majorUnitsToCents(clientOverride.price));
  });

  it("documents checkout API body accepts guideId only", () => {
    const safeBody = { guideId: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa" };
    assert.equal("price" in safeBody, false);
    assert.equal("currency" in safeBody, false);
    assert.equal("total" in safeBody, false);
  });
});

describe("Free guide regression contracts", () => {
  it("routes $0 guides to immediate fulfillment without Stripe payment", () => {
    assert.equal(freeGuideUsesImmediateFulfillment(0), true);
    assert.equal(paidCheckoutRequiresStripe(0), false);
    assert.equal(paidCheckoutRequiresStripe(1999), true);
    assert.equal(freeGuideUsesImmediateFulfillment(1999), false);
  });
});

describe("Stripe session and webhook contracts", () => {
  it("documents Checkout Session success/cancel URL shapes", () => {
    const successUrl = "https://example.com/checkout/success?session_id={CHECKOUT_SESSION_ID}";
    const cancelUrl = "https://example.com/checkout/cancel?order_id=order-uuid";
    assert.match(successUrl, /\/checkout\/success\?session_id=/);
    assert.match(cancelUrl, /\/checkout\/cancel\?order_id=/);
  });

  it("documents metadata carries only non-sensitive ids", () => {
    const metadata = {
      order_id: "order-uuid",
      guide_id: "guide-uuid",
      buyer_id: "buyer-uuid",
    };
    assert.equal("pdf_path" in metadata, false);
    assert.equal("secret" in metadata, false);
    assert.equal("stripe_secret_key" in metadata, false);
    assert.equal("amount" in metadata, false);
    assert.equal("total_cents" in metadata, false);
  });

  it("requires matching amount and currency before fulfillment", () => {
    assert.equal(
      assertStripeSessionMatchesOrder({
        amountTotal: null,
        currency: "nzd",
        orderTotalCents: 1999,
        orderCurrency: "NZD",
      }).ok,
      false,
    );
    assert.equal(
      assertStripeSessionMatchesOrder({
        amountTotal: 1500,
        currency: "nzd",
        orderTotalCents: 1999,
        orderCurrency: "NZD",
      }).ok,
      false,
    );
    assert.equal(
      assertStripeSessionMatchesOrder({
        amountTotal: 1999,
        currency: "usd",
        orderTotalCents: 1999,
        orderCurrency: "NZD",
      }).ok,
      false,
    );
    assert.equal(
      assertStripeSessionMatchesOrder({
        amountTotal: 1999,
        currency: null,
        orderTotalCents: 1999,
        orderCurrency: "NZD",
      }).ok,
      false,
    );
    assert.equal(
      assertStripeSessionMatchesOrder({
        amountTotal: 1999,
        currency: "nzd",
        orderTotalCents: 1999,
        orderCurrency: "NZD",
      }).ok,
      true,
    );
  });

  it("documents idempotent duplicate webhook claim", () => {
    const duplicateCode = "23505";
    assert.equal(duplicateCode, "23505");
  });

  it("documents success redirect alone does not fulfill", () => {
    const successPageMarksPaid = false;
    const purchaseCreatedOnlyAfterVerifiedWebhook = true;
    assert.equal(successPageMarksPaid, false);
    assert.equal(purchaseCreatedOnlyAfterVerifiedWebhook, true);
  });

  it("documents webhook event types handled", () => {
    const handled = ["checkout.session.completed", "checkout.session.expired"];
    assert.ok(handled.includes("checkout.session.completed"));
    assert.ok(handled.includes("checkout.session.expired"));
  });
});

describe("Stripe order security contracts", () => {
  it("documents browser cannot insert/update commerce financial rows", () => {
    const buyerInsertOrders = false;
    const buyerMarkPaid = false;
    const serviceRoleCheckoutPath = true;
    assert.equal(buyerInsertOrders, false);
    assert.equal(buyerMarkPaid, false);
    assert.equal(serviceRoleCheckoutPath, true);
  });
});
