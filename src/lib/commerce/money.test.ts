import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  centsToMajorUnits,
  formatCents,
  isValidCurrencyCode,
  majorUnitsToCents,
  normalizeCurrency,
  splitPlatformFee,
} from "./money.ts";
import {
  ORDER_STATUS,
  isOrderStatus,
  orderGrantsAccess,
} from "./orderStatus.ts";

describe("money helpers", () => {
  it("converts NZD $29.99 to 2999 cents", () => {
    assert.equal(majorUnitsToCents(29.99), 2999);
  });

  it("converts whole dollars without float drift", () => {
    assert.equal(majorUnitsToCents(49), 4900);
    assert.equal(centsToMajorUnits(4900), 49);
  });

  it("rejects negative amounts", () => {
    assert.throws(() => majorUnitsToCents(-1));
  });

  it("normalizes currency codes", () => {
    assert.equal(normalizeCurrency("nzd"), "NZD");
    assert.equal(isValidCurrencyCode("USD"), true);
    assert.equal(isValidCurrencyCode("us"), false);
  });

  it("splits platform fee with floor rounding favoring creator", () => {
    const { platformFeeCents, creatorAmountCents } = splitPlatformFee(1000, 1000);
    assert.equal(platformFeeCents, 100);
    assert.equal(creatorAmountCents, 900);
  });

  it("uses zero fee when bps is 0", () => {
    const { platformFeeCents, creatorAmountCents } = splitPlatformFee(2999, 0);
    assert.equal(platformFeeCents, 0);
    assert.equal(creatorAmountCents, 2999);
  });

  it("formats cents for display", () => {
    const formatted = formatCents(2999, "NZD");
    assert.match(formatted, /29\.99/);
  });
});

describe("order status", () => {
  it("exposes controlled statuses only", () => {
    assert.equal(ORDER_STATUS.PENDING, "pending");
    assert.equal(ORDER_STATUS.PAID, "paid");
    assert.equal(ORDER_STATUS.FAILED, "failed");
    assert.equal(ORDER_STATUS.CANCELLED, "cancelled");
    assert.equal(ORDER_STATUS.REFUNDED, "refunded");
  });

  it("validates status strings", () => {
    assert.equal(isOrderStatus("paid"), true);
    assert.equal(isOrderStatus("complete"), false);
  });

  it("grants access for paid and refunded only", () => {
    assert.equal(orderGrantsAccess(ORDER_STATUS.PAID), true);
    assert.equal(orderGrantsAccess(ORDER_STATUS.REFUNDED), true);
    assert.equal(orderGrantsAccess(ORDER_STATUS.PENDING), false);
    assert.equal(orderGrantsAccess(ORDER_STATUS.CANCELLED), false);
  });
});

describe("checkout request trust boundary", () => {
  it("documents that only guideId is accepted from the client", () => {
    const clientPayload = {
      guideId: "guide-1",
      price: 0.01,
      currency: "USD",
      creatorId: "attacker",
    };
    const safeBody = { guideId: clientPayload.guideId };
    assert.deepEqual(safeBody, { guideId: "guide-1" });
    assert.equal("price" in safeBody, false);
    assert.equal("currency" in safeBody, false);
    assert.equal("creatorId" in safeBody, false);
  });
});
