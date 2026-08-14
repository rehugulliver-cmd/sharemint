import type { Enums } from "@/types/supabase";
import {
  isValidCurrencyCode,
  normalizeCurrency,
  splitPlatformFee,
} from "./money";

export const LEDGER_ENTRY_TYPE = {
  SALE: "sale",
  REVERSAL: "reversal",
} as const satisfies Record<string, Enums<"ledger_entry_type">>;

export const LEDGER_ENTRY_STATUS = {
  PENDING: "pending",
  AVAILABLE: "available",
  PAID: "paid",
  REVERSED: "reversed",
} as const satisfies Record<string, Enums<"ledger_entry_status">>;

export type LedgerEntryType = Enums<"ledger_entry_type">;
export type LedgerEntryStatus = Enums<"ledger_entry_status">;

export type SaleAllocationInput = {
  grossAmountCents: number;
  platformFeeBps: number;
  /** Precomputed commission cents. Prefer this when already known. */
  affiliateCommissionCents?: number;
  /** When cents omitted, commission = floor(gross * bps / 10000). */
  affiliateCommissionBps?: number;
  currency: string;
};

export type SaleAllocation = {
  grossAmountCents: number;
  platformFeeCents: number;
  affiliateCommissionCents: number;
  creatorAmountCents: number;
  currency: string;
};

/**
 * Single deterministic allocation for a sale.
 * Used by checkout, ledger math tests, and reporting — never recalculate ad-hoc.
 *
 * gross - platform_fee - affiliate_commission = creator_amount
 */
export function calculateSaleAllocation(
  input: SaleAllocationInput,
): SaleAllocation {
  const currency = normalizeCurrency(input.currency);
  if (!isValidCurrencyCode(currency)) {
    throw new Error("Invalid currency code.");
  }

  const grossAmountCents = input.grossAmountCents;
  if (!Number.isSafeInteger(grossAmountCents) || grossAmountCents < 0) {
    throw new Error("Invalid gross amount.");
  }

  let affiliateCommissionCents = input.affiliateCommissionCents;
  if (affiliateCommissionCents === undefined) {
    const bps = input.affiliateCommissionBps ?? 0;
    if (!Number.isSafeInteger(bps) || bps < 0 || bps > 10_000) {
      throw new Error("Invalid affiliate commission basis points.");
    }
    affiliateCommissionCents = Math.floor((grossAmountCents * bps) / 10_000);
  }

  if (
    !Number.isSafeInteger(affiliateCommissionCents) ||
    affiliateCommissionCents < 0
  ) {
    throw new Error("Invalid affiliate commission.");
  }

  const { platformFeeCents } = splitPlatformFee(
    grossAmountCents,
    input.platformFeeBps,
  );

  if (platformFeeCents + affiliateCommissionCents > grossAmountCents) {
    throw new Error("Fees exceed gross amount.");
  }

  const creatorAmountCents =
    grossAmountCents - platformFeeCents - affiliateCommissionCents;

  return {
    grossAmountCents,
    platformFeeCents,
    affiliateCommissionCents,
    creatorAmountCents,
    currency,
  };
}

/**
 * Builds a reversal allocation mirroring an original sale (append-only).
 * Does not mutate or delete the original record — callers insert a new row.
 */
export function buildReversalAllocation(
  original: SaleAllocation,
): SaleAllocation {
  return { ...original };
}
