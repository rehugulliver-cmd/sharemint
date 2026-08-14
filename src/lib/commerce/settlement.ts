/**
 * Settlement / holding period for creator earnings.
 *
 * SHAREMINT_EARNINGS_HOLDING_DAYS — days after payment before a sale ledger
 * entry becomes "available". Default 0 is a deliberate placeholder until a
 * settlement policy is decided (not a final business rule).
 */
const DEFAULT_HOLDING_DAYS = 0;

export function getEarningsHoldingDays(): number {
  const raw = process.env.SHAREMINT_EARNINGS_HOLDING_DAYS?.trim();
  if (!raw) return DEFAULT_HOLDING_DAYS;

  const parsed = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > 3650) {
    throw new Error(
      "SHAREMINT_EARNINGS_HOLDING_DAYS must be an integer between 0 and 3650.",
    );
  }
  return parsed;
}
