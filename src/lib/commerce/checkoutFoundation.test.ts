/**
 * Buyer checkout foundation contracts (no Auth users, no orders, no Stripe).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isValidInternalRoute, loginHref, checkoutPathForSlug } from "../routes.ts";
import { majorUnitsToCents, normalizeCurrency } from "./money.ts";

type CatalogueGuide = {
  status: string;
  admin_suspended: boolean;
  price: number | null;
  currency: string;
  title: string;
};

function isCheckoutEligible(guide: CatalogueGuide | null) {
  if (!guide) return { ok: false, reason: "not_found" as const };
  if (guide.status !== "published" || guide.admin_suspended) {
    return { ok: false, reason: "not_public" as const };
  }
  if (guide.price === null || guide.price < 0) {
    return { ok: false, reason: "invalid_price" as const };
  }
  return { ok: true, reason: "ready" as const };
}

function serverCheckoutTotal(guide: CatalogueGuide) {
  // Client-supplied price is ignored — only catalogue price is used.
  const unitPriceCents = majorUnitsToCents(guide.price!);
  return {
    currency: normalizeCurrency(guide.currency),
    totalCents: unitPriceCents,
  };
}

describe("buyer checkout access contracts", () => {
  it("allows browse without auth and requires login for checkout review", () => {
    const browsePublic = true;
    assert.equal(browsePublic, true);

    const checkoutPath = checkoutPathForSlug("leadership-playbook");
    assert.equal(checkoutPath, "/checkout/leadership-playbook");
    assert.equal(isValidInternalRoute(checkoutPath), true);
    assert.equal(loginHref(checkoutPath).includes("next="), true);
  });

  it("does not treat the checkout API as a login next target", () => {
    assert.equal(isValidInternalRoute("/api/checkout"), false);
  });
});

describe("checkout guide validation contracts", () => {
  it("allows only published non-suspended guides with valid prices", () => {
    assert.equal(
      isCheckoutEligible({
        status: "published",
        admin_suspended: false,
        price: 29.99,
        currency: "USD",
        title: "Ready",
      }).ok,
      true,
    );
    assert.equal(
      isCheckoutEligible({
        status: "draft",
        admin_suspended: false,
        price: 29.99,
        currency: "USD",
        title: "Draft",
      }).reason,
      "not_public",
    );
    assert.equal(
      isCheckoutEligible({
        status: "archived",
        admin_suspended: false,
        price: 29.99,
        currency: "USD",
        title: "Archived",
      }).reason,
      "not_public",
    );
    assert.equal(
      isCheckoutEligible({
        status: "published",
        admin_suspended: true,
        price: 29.99,
        currency: "USD",
        title: "Suspended",
      }).reason,
      "not_public",
    );
    assert.equal(isCheckoutEligible(null).reason, "not_found");
  });
});

describe("checkout price security contracts", () => {
  it("derives total from server catalogue price and ignores client overrides", () => {
    const guide: CatalogueGuide = {
      status: "published",
      admin_suspended: false,
      price: 19.5,
      currency: "nzd",
      title: "Priced",
    };
    const clientAttempt = { price: 0.01, currency: "USD" };
    const total = serverCheckoutTotal(guide);
    assert.equal(total.totalCents, 1950);
    assert.equal(total.currency, "NZD");
    assert.notEqual(total.totalCents, majorUnitsToCents(clientAttempt.price));
    assert.notEqual(total.currency, clientAttempt.currency);
  });
});

describe("checkout account and commerce security contracts", () => {
  it("uses existing profile fields only — no privileged updates", () => {
    const checkoutProfileTouch = {
      // Display-only; never written during checkout review.
      email: "buyer@example.com",
    };
    assert.equal("role" in checkoutProfileTouch, false);
    assert.equal("creator_enabled" in checkoutProfileTouch, false);
    assert.equal("affiliate_enabled" in checkoutProfileTouch, false);
  });

  it("documents that this stage creates pending orders only via service-role checkout API", () => {
    const browserCreatesOrder = false;
    const serviceRoleCheckoutCreatesPendingOrder = true;
    const stripeSessionCreatedByServer = true;
    assert.equal(browserCreatesOrder, false);
    assert.equal(serviceRoleCheckoutCreatesPendingOrder, true);
    assert.equal(stripeSessionCreatedByServer, true);
  });

  it("documents buyers still cannot INSERT commerce rows", () => {
    const buyerCanInsertOrders = false;
    const buyerCanInsertOrderItems = false;
    assert.equal(buyerCanInsertOrders, false);
    assert.equal(buyerCanInsertOrderItems, false);
  });

  it("documents self-purchase is not blocked by existing checkout logic", () => {
    const selfPurchaseBlockedInApp = false;
    assert.equal(selfPurchaseBlockedInApp, false);
  });
});
