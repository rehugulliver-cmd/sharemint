/**
 * Stripe environment access. Secrets stay server-side only.
 *
 * Required for paid Checkout + webhook fulfillment:
 * - STRIPE_SECRET_KEY (must be sk_test_…; sk_live_ is rejected)
 * - STRIPE_WEBHOOK_SECRET (whsec_…)
 * - SUPABASE_SERVICE_ROLE_KEY (separate module; server-only)
 *
 * Optional for the current hosted Checkout redirect flow:
 * - NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY (pk_test_…) — not consumed by
 *   server-created Checkout Sessions; reserved for future client SDK use.
 *
 * Site redirects use NEXT_PUBLIC_SITE_URL when set; otherwise localhost in
 * development (see branding.ts).
 *
 * Never put STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET in a NEXT_PUBLIC_* variable.
 */

export type StripeEnv = {
  secretKey: string;
  publishableKey: string | null;
  webhookSecret: string;
};

/** True when a non-empty STRIPE_SECRET_KEY is present (still validated on use). */
export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

/**
 * Returns the server-only Stripe secret key.
 * Requires test-mode keys (`sk_test_`). Live keys are rejected.
 */
export function getStripeSecretKey(): string {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) {
    throw new Error(
      "Stripe is not configured. Set STRIPE_SECRET_KEY (test mode) in the server environment.",
    );
  }
  if (secretKey.startsWith("sk_live_")) {
    throw new Error(
      "Live Stripe secret keys are blocked. Use a sk_test_ key for this environment.",
    );
  }
  if (!secretKey.startsWith("sk_test_")) {
    throw new Error(
      "Stripe secret key must be a test-mode key starting with sk_test_.",
    );
  }
  return secretKey;
}

export function getStripeWebhookSecret(): string {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    throw new Error(
      "Stripe webhook secret is not configured. Set STRIPE_WEBHOOK_SECRET.",
    );
  }
  return webhookSecret;
}

/**
 * Optional publishable key. Not required for redirect Checkout Sessions.
 * If set, prefers pk_test_ and rejects pk_live_.
 */
export function getStripePublishableKey(): string | null {
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() || null;
  if (!key) return null;
  if (key.startsWith("pk_live_")) {
    throw new Error(
      "Live Stripe publishable keys are blocked. Use a pk_test_ key for this environment.",
    );
  }
  return key;
}

/** Pure helpers for env contract tests (no secrets returned). */
export function assertStripeSecretKeyFormat(secretKey: string): {
  ok: true;
} | { ok: false; error: string } {
  const trimmed = secretKey.trim();
  if (!trimmed) {
    return { ok: false, error: "Stripe secret key is missing." };
  }
  if (trimmed.startsWith("sk_live_")) {
    return { ok: false, error: "Live Stripe secret keys are blocked." };
  }
  if (!trimmed.startsWith("sk_test_")) {
    return {
      ok: false,
      error: "Stripe secret key must start with sk_test_.",
    };
  }
  return { ok: true };
}
