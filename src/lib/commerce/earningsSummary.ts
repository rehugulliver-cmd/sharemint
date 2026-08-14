export type CreatorEarningsSummary = {
  currency: string;
  saleCount: number;
  grossRevenueCents: number;
  platformFeeCents: number;
  affiliateCommissionCents: number;
  creatorEarningsCents: number;
  pendingCents: number;
  availableCents: number;
  paidCents: number;
  reversedSaleCents: number;
};

const EMPTY_SUMMARY = (currency = "NZD"): CreatorEarningsSummary => ({
  currency,
  saleCount: 0,
  grossRevenueCents: 0,
  platformFeeCents: 0,
  affiliateCommissionCents: 0,
  creatorEarningsCents: 0,
  pendingCents: 0,
  availableCents: 0,
  paidCents: 0,
  reversedSaleCents: 0,
});

/**
 * Derives creator balances from authoritative ledger rows (never a mutable cache).
 * Available = available sales − reversals (append-oriented).
 */
export function summarizeCreatorLedger(
  rows: Array<{
    entry_type: string;
    status: string;
    gross_amount_cents: number;
    platform_fee_cents: number;
    affiliate_commission_cents: number;
    creator_amount_cents: number;
    currency: string;
  }>,
): CreatorEarningsSummary {
  if (rows.length === 0) return EMPTY_SUMMARY();

  const currency = rows[0]?.currency ?? "NZD";
  let saleCount = 0;
  let grossRevenueCents = 0;
  let platformFeeCents = 0;
  let affiliateCommissionCents = 0;
  let creatorEarningsCents = 0;
  let pendingCents = 0;
  let availableCents = 0;
  let paidCents = 0;
  let reversedSaleCents = 0;
  let reversalCreatorCents = 0;

  for (const row of rows) {
    if (row.entry_type === "sale") {
      saleCount += 1;
      grossRevenueCents += row.gross_amount_cents;
      platformFeeCents += row.platform_fee_cents;
      affiliateCommissionCents += row.affiliate_commission_cents;
      creatorEarningsCents += row.creator_amount_cents;

      if (row.status === "pending") {
        pendingCents += row.creator_amount_cents;
      } else if (row.status === "available") {
        availableCents += row.creator_amount_cents;
      } else if (row.status === "paid") {
        paidCents += row.creator_amount_cents;
      } else if (row.status === "reversed") {
        reversedSaleCents += row.creator_amount_cents;
      }
    } else if (row.entry_type === "reversal") {
      reversalCreatorCents += row.creator_amount_cents;
    }
  }

  availableCents = Math.max(0, availableCents - reversalCreatorCents);

  return {
    currency,
    saleCount,
    grossRevenueCents,
    platformFeeCents,
    affiliateCommissionCents,
    creatorEarningsCents,
    pendingCents,
    availableCents,
    paidCents,
    reversedSaleCents,
  };
}
