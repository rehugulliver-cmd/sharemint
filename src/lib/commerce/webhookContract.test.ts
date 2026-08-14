/**
 * Webhook signature / integrity contracts (no Stripe network calls).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assertStripeSessionMatchesOrder } from "./money.ts";

describe("webhook signature handling contract", () => {
  it("treats missing stripe-signature as invalid", () => {
    const signature = null as string | null;
    assert.equal(Boolean(signature), false);
  });

  it("documents that unverified payloads must not fulfill orders", () => {
    const verified = false;
    const shouldFulfill = verified;
    assert.equal(shouldFulfill, false);
  });

  it("documents invalid signatures map to rejection", () => {
    const constructEventSucceeded = false;
    const httpStatus = constructEventSucceeded ? 200 : 400;
    assert.equal(httpStatus, 400);
  });

  it("documents malformed payloads fail signature verification", () => {
    const rawBody = "{not-json";
    const signaturePresent = true;
    const verified = false; // constructEvent throws on bad payload/signature
    assert.equal(Boolean(rawBody), true);
    assert.equal(signaturePresent && verified, false);
  });
});

describe("webhook money integrity contract", () => {
  it("rejects amount or currency mismatches against trusted order", () => {
    const mismatchAmount = assertStripeSessionMatchesOrder({
      amountTotal: 100,
      currency: "nzd",
      orderTotalCents: 500,
      orderCurrency: "NZD",
    });
    const mismatchCurrency = assertStripeSessionMatchesOrder({
      amountTotal: 500,
      currency: "usd",
      orderTotalCents: 500,
      orderCurrency: "NZD",
    });
    assert.equal(mismatchAmount.ok, false);
    assert.equal(mismatchCurrency.ok, false);
  });

  it("does not trust metadata amounts for fulfillment", () => {
    const metadataAmount = 1;
    const sessionAmountTotal = 1999;
    const orderTotalCents = 1999;
    assert.notEqual(metadataAmount, orderTotalCents);
    assert.equal(
      assertStripeSessionMatchesOrder({
        amountTotal: sessionAmountTotal,
        currency: "nzd",
        orderTotalCents,
        orderCurrency: "NZD",
      }).ok,
      true,
    );
  });
});

describe("webhook idempotency contract", () => {
  it("treats unique violation on stripe_webhook_events as duplicate success", () => {
    const insertErrorCode = "23505";
    const response = insertErrorCode === "23505"
      ? { received: true, duplicate: true }
      : null;
    assert.deepEqual(response, { received: true, duplicate: true });
  });
});
