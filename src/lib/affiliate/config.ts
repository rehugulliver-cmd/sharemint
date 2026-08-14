/**
 * Default affiliate commission in basis points (0–10000).
 * Default 0 is a deliberate placeholder until a business rate is chosen.
 * Per-guide `guides.affiliate_commission_bps` overrides when set.
 */
const DEFAULT_AFFILIATE_COMMISSION_BPS = 0;

export function getDefaultAffiliateCommissionBps(): number {
  const raw = process.env.SHAREMINT_DEFAULT_AFFILIATE_COMMISSION_BPS?.trim();
  if (!raw) return DEFAULT_AFFILIATE_COMMISSION_BPS;

  const parsed = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > 10_000) {
    throw new Error(
      "SHAREMINT_DEFAULT_AFFILIATE_COMMISSION_BPS must be an integer between 0 and 10000.",
    );
  }
  return parsed;
}

/**
 * Attribution window in days. Configurable placeholder — not a final policy.
 */
const DEFAULT_ATTRIBUTION_DAYS = 30;

export function getAffiliateAttributionDays(): number {
  const raw = process.env.SHAREMINT_AFFILIATE_ATTRIBUTION_DAYS?.trim();
  if (!raw) return DEFAULT_ATTRIBUTION_DAYS;

  const parsed = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > 3650) {
    throw new Error(
      "SHAREMINT_AFFILIATE_ATTRIBUTION_DAYS must be an integer between 0 and 3650.",
    );
  }
  return parsed;
}

export function resolveGuideCommissionBps(
  guideCommissionBps: number | null | undefined,
): number {
  if (
    guideCommissionBps !== null &&
    guideCommissionBps !== undefined &&
    Number.isSafeInteger(guideCommissionBps)
  ) {
    if (guideCommissionBps < 0 || guideCommissionBps > 10_000) {
      throw new Error("Invalid guide affiliate commission.");
    }
    return guideCommissionBps;
  }
  return getDefaultAffiliateCommissionBps();
}
