/**
 * Minimum payout threshold configuration.
 *
 * SHAREMINT_MINIMUM_PAYOUT_CENTS — integer minor units. Default 0 is a
 * placeholder until a business minimum is decided. Do not hard-code elsewhere.
 */
const DEFAULT_MINIMUM_PAYOUT_CENTS = 0;

export function getMinimumPayoutCents(): number {
  const raw = process.env.SHAREMINT_MINIMUM_PAYOUT_CENTS?.trim();
  if (!raw) return DEFAULT_MINIMUM_PAYOUT_CENTS;

  const parsed = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0) {
    throw new Error(
      "SHAREMINT_MINIMUM_PAYOUT_CENTS must be a non-negative integer (cents).",
    );
  }
  return parsed;
}
