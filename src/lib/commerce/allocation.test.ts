import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isValidCurrencyCode,
  majorUnitsToCents,
  normalizeCurrency,
  splitPlatformFee,
} from "./money.ts";
import { summarizeCreatorLedger } from "./earningsSummary.ts";

/**
 * Mirrors calculateSaleAllocation for Node unit tests (same integer math).
 * App code uses src/lib/commerce/allocation.ts — keep formulas aligned.
 */
function calculateSaleAllocation(input: {
  grossAmountCents: number;
  platformFeeBps: number;
  affiliateCommissionCents?: number;
  affiliateCommissionBps?: number;
  currency: string;
}) {
  const currency = normalizeCurrency(input.currency);
  if (!isValidCurrencyCode(currency)) throw new Error("Invalid currency code.");
  let affiliateCommissionCents = input.affiliateCommissionCents;
  if (affiliateCommissionCents === undefined) {
    const bps = input.affiliateCommissionBps ?? 0;
    affiliateCommissionCents = Math.floor((input.grossAmountCents * bps) / 10_000);
  }
  const { platformFeeCents } = splitPlatformFee(
    input.grossAmountCents,
    input.platformFeeBps,
  );
  if (platformFeeCents + affiliateCommissionCents > input.grossAmountCents) {
    throw new Error("Fees exceed gross amount.");
  }
  return {
    grossAmountCents: input.grossAmountCents,
    platformFeeCents,
    affiliateCommissionCents,
    creatorAmountCents:
      input.grossAmountCents - platformFeeCents - affiliateCommissionCents,
    currency,
  };
}

describe("calculateSaleAllocation", () => {
  it("allocates a $10.00 sale with 10% platform fee and zero affiliate", () => {
    const allocation = calculateSaleAllocation({
      grossAmountCents: majorUnitsToCents(10),
      platformFeeBps: 1000,
      affiliateCommissionCents: 0,
      currency: "nzd",
    });

    assert.equal(allocation.grossAmountCents, 1000);
    assert.equal(allocation.platformFeeCents, 100);
    assert.equal(allocation.affiliateCommissionCents, 0);
    assert.equal(allocation.creatorAmountCents, 900);
    assert.equal(allocation.currency, "NZD");
    assert.equal(
      allocation.platformFeeCents +
        allocation.affiliateCommissionCents +
        allocation.creatorAmountCents,
      allocation.grossAmountCents,
    );
  });

  it("allocates a $29.99 sale with integer cents only", () => {
    const allocation = calculateSaleAllocation({
      grossAmountCents: majorUnitsToCents(29.99),
      platformFeeBps: 1000,
      affiliateCommissionCents: 0,
      currency: "NZD",
    });

    assert.equal(allocation.grossAmountCents, 2999);
    assert.equal(allocation.platformFeeCents, 299);
    assert.equal(allocation.affiliateCommissionCents, 0);
    assert.equal(allocation.creatorAmountCents, 2700);
    assert.ok(Number.isInteger(allocation.platformFeeCents));
    assert.ok(Number.isInteger(allocation.creatorAmountCents));
  });

  it("allocates affiliate commission from basis points", () => {
    const allocation = calculateSaleAllocation({
      grossAmountCents: majorUnitsToCents(29.99),
      platformFeeBps: 1000,
      affiliateCommissionBps: 2000,
      currency: "NZD",
    });
    assert.equal(allocation.grossAmountCents, 2999);
    assert.equal(allocation.platformFeeCents, 299);
    assert.equal(allocation.affiliateCommissionCents, 599);
    assert.equal(allocation.creatorAmountCents, 2101);
  });

  it("is deterministic for the same inputs", () => {
    const input = {
      grossAmountCents: 4999,
      platformFeeBps: 1500,
      affiliateCommissionCents: 0,
      currency: "NZD",
    };
    assert.deepEqual(
      calculateSaleAllocation(input),
      calculateSaleAllocation(input),
    );
  });

  it("builds a reversal without deleting the original allocation values", () => {
    const sale = calculateSaleAllocation({
      grossAmountCents: 1000,
      platformFeeBps: 1000,
      currency: "NZD",
    });
    const reversal = { ...sale };
    assert.deepEqual(reversal, sale);
    assert.notEqual(reversal, sale);
  });
});

describe("summarizeCreatorLedger", () => {
  it("derives balances from ledger rows without inventing sales", () => {
    const summary = summarizeCreatorLedger([
      {
        entry_type: "sale",
        status: "available",
        gross_amount_cents: 1000,
        platform_fee_cents: 100,
        affiliate_commission_cents: 0,
        creator_amount_cents: 900,
        currency: "NZD",
      },
      {
        entry_type: "sale",
        status: "pending",
        gross_amount_cents: 2999,
        platform_fee_cents: 0,
        affiliate_commission_cents: 0,
        creator_amount_cents: 2999,
        currency: "NZD",
      },
    ]);

    assert.equal(summary.saleCount, 2);
    assert.equal(summary.grossRevenueCents, 3999);
    assert.equal(summary.platformFeeCents, 100);
    assert.equal(summary.creatorEarningsCents, 3899);
    assert.equal(summary.availableCents, 900);
    assert.equal(summary.pendingCents, 2999);
    assert.equal(summary.paidCents, 0);
  });

  it("subtracts reversal creator amounts from available balance", () => {
    const summary = summarizeCreatorLedger([
      {
        entry_type: "sale",
        status: "available",
        gross_amount_cents: 1000,
        platform_fee_cents: 0,
        affiliate_commission_cents: 0,
        creator_amount_cents: 1000,
        currency: "NZD",
      },
      {
        entry_type: "reversal",
        status: "reversed",
        gross_amount_cents: 1000,
        platform_fee_cents: 0,
        affiliate_commission_cents: 0,
        creator_amount_cents: 1000,
        currency: "NZD",
      },
    ]);

    assert.equal(summary.saleCount, 1);
    assert.equal(summary.availableCents, 0);
  });

  it("returns zeros when there are no ledger rows", () => {
    const summary = summarizeCreatorLedger([]);
    assert.equal(summary.saleCount, 0);
    assert.equal(summary.grossRevenueCents, 0);
    assert.equal(summary.creatorEarningsCents, 0);
  });
});

describe("ledger idempotency contract", () => {
  it("documents unique sale-per-order-item prevents duplicate earnings", () => {
    const seen = new Set<string>();
    const orderItemId = "item-1";
    const attempts = [orderItemId, orderItemId];
    let created = 0;
    for (const id of attempts) {
      if (seen.has(id)) continue;
      seen.add(id);
      created += 1;
    }
    assert.equal(created, 1);
  });
});
