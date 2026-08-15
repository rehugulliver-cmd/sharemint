/**
 * ShareMint platform fee — fixed at 10% (1000 bps).
 * Creators cannot change this. Env overrides are intentionally ignored.
 */
export const SHAREMINT_PLATFORM_FEE_BPS = 1000;

/**
 * Affiliate commission may not consume ShareMint's platform fee.
 * Max = 100% − 10% platform = 90% (9000 bps).
 */
export const MAX_AFFILIATE_COMMISSION_BPS =
  10_000 - SHAREMINT_PLATFORM_FEE_BPS;

/** Always returns ShareMint's fixed 10% platform fee in basis points. */
export function getPlatformFeeBps(): number {
  return SHAREMINT_PLATFORM_FEE_BPS;
}

export function assertAffiliateCommissionBps(
  bps: number,
): { ok: true } | { ok: false; error: string } {
  if (!Number.isSafeInteger(bps) || bps < 0) {
    return { ok: false, error: "Affiliate commission must be a non-negative integer." };
  }
  if (bps > MAX_AFFILIATE_COMMISSION_BPS) {
    return {
      ok: false,
      error: `Affiliate commission cannot exceed ${MAX_AFFILIATE_COMMISSION_BPS / 100}% so ShareMint retains its fixed 10% platform fee.`,
    };
  }
  return { ok: true };
}
