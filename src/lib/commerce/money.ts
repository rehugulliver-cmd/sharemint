/**
 * Monetary helpers. Guide catalogue prices are major units (e.g. 29.99);
 * order rows store integer minor units (cents). Never use floating-point
 * arithmetic for money beyond a carefully rounded conversion.
 */

const CURRENCY_CODE = /^[A-Z]{3}$/;

export function normalizeCurrency(currency: string): string {
  return currency.trim().toUpperCase();
}

export function isValidCurrencyCode(currency: string): boolean {
  return CURRENCY_CODE.test(normalizeCurrency(currency));
}

/**
 * Converts a major-unit decimal (e.g. 29.99) to integer cents (2999).
 * Rejects non-finite values and more than 2 decimal places after rounding.
 */
export function majorUnitsToCents(amount: number): number {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error("Invalid monetary amount.");
  }

  const cents = Math.round(amount * 100);
  if (!Number.isSafeInteger(cents) || cents < 0) {
    throw new Error("Invalid monetary amount.");
  }
  return cents;
}

export function centsToMajorUnits(cents: number): number {
  if (!Number.isSafeInteger(cents)) {
    throw new Error("Invalid cent amount.");
  }
  return cents / 100;
}

export function formatCents(cents: number, currency: string): string {
  const major = centsToMajorUnits(cents);
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: normalizeCurrency(currency),
    }).format(major);
  } catch {
    return `${normalizeCurrency(currency)} ${major.toFixed(2)}`;
  }
}

/**
 * Splits a subtotal into platform fee + creator amount using basis points.
 * Fee is floored so the creator receives any remainder from rounding.
 */
export function splitPlatformFee(
  subtotalCents: number,
  platformFeeBps: number,
): { platformFeeCents: number; creatorAmountCents: number } {
  if (!Number.isSafeInteger(subtotalCents) || subtotalCents < 0) {
    throw new Error("Invalid subtotal.");
  }
  if (
    !Number.isSafeInteger(platformFeeBps) ||
    platformFeeBps < 0 ||
    platformFeeBps > 10_000
  ) {
    throw new Error("Invalid platform fee basis points.");
  }

  const platformFeeCents = Math.floor((subtotalCents * platformFeeBps) / 10_000);
  const creatorAmountCents = subtotalCents - platformFeeCents;
  return { platformFeeCents, creatorAmountCents };
}

/**
 * Compares Stripe Checkout Session money fields to the trusted order row.
 * Never trusts client or Stripe metadata amounts for authorization.
 */
export function assertStripeSessionMatchesOrder(input: {
  amountTotal: number | null;
  currency: string | null | undefined;
  orderTotalCents: number;
  orderCurrency: string;
}): { ok: true } | { ok: false; error: string } {
  // Stripe amount_total is minor units; must match trusted order total.
  // Missing amount_total is treated as unsafe — never fulfill without it.
  if (
    input.amountTotal === null ||
    input.amountTotal !== input.orderTotalCents
  ) {
    return {
      ok: false,
      error: "Stripe amount does not match trusted order total.",
    };
  }

  const sessionCurrency = input.currency?.trim()
    ? normalizeCurrency(input.currency)
    : "";
  const orderCurrency = normalizeCurrency(input.orderCurrency);
  if (!sessionCurrency || sessionCurrency !== orderCurrency) {
    return {
      ok: false,
      error: "Stripe currency does not match trusted order currency.",
    };
  }

  return { ok: true };
}
