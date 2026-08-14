/**
 * Stripe env validation contracts (no real secrets, no network).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assertStripeSecretKeyFormat } from "./env.ts";

describe("Stripe secret key format", () => {
  it("accepts sk_test_ keys", () => {
    assert.equal(assertStripeSecretKeyFormat("sk_test_example").ok, true);
  });

  it("rejects sk_live_ keys", () => {
    const result = assertStripeSecretKeyFormat("sk_live_example");
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.match(result.error, /Live Stripe secret keys are blocked/);
    }
  });

  it("rejects keys that are not sk_test_", () => {
    const result = assertStripeSecretKeyFormat("rk_test_example");
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.match(result.error, /sk_test_/);
    }
  });

  it("rejects empty keys", () => {
    assert.equal(assertStripeSecretKeyFormat("").ok, false);
    assert.equal(assertStripeSecretKeyFormat("   ").ok, false);
  });
});

describe("Stripe env role contracts", () => {
  it("documents server-only secret names", () => {
    const serverOnly = [
      "STRIPE_SECRET_KEY",
      "STRIPE_WEBHOOK_SECRET",
      "SUPABASE_SERVICE_ROLE_KEY",
    ];
    for (const name of serverOnly) {
      assert.equal(name.startsWith("NEXT_PUBLIC_"), false);
    }
  });

  it("documents publishable key as optional for redirect Checkout", () => {
    const requiredForRedirectCheckout = [
      "STRIPE_SECRET_KEY",
      "STRIPE_WEBHOOK_SECRET",
      "SUPABASE_SERVICE_ROLE_KEY",
    ];
    assert.equal(
      requiredForRedirectCheckout.includes("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"),
      false,
    );
  });
});
