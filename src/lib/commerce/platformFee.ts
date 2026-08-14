/**
 * Platform fee configuration.
 *
 * ShareMint has not finalized a commission rate. Read from
 * SHAREMINT_PLATFORM_FEE_BPS (0–10000). Default is 0 — a deliberate
 * placeholder, not a business decision. Do not hard-code a rate elsewhere.
 */
const DEFAULT_PLATFORM_FEE_BPS = 0;

export function getPlatformFeeBps(): number {
  const raw = process.env.SHAREMINT_PLATFORM_FEE_BPS?.trim();
  if (!raw) return DEFAULT_PLATFORM_FEE_BPS;

  const parsed = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > 10_000) {
    throw new Error(
      "SHAREMINT_PLATFORM_FEE_BPS must be an integer between 0 and 10000.",
    );
  }
  return parsed;
}
