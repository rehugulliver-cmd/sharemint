import Stripe from "stripe";
import { getStripeSecretKey } from "./env";

let stripeSingleton: Stripe | null = null;

/** Server-only Stripe SDK client (test-mode secret key required). */
export function getStripe(): Stripe {
  if (!stripeSingleton) {
    stripeSingleton = new Stripe(getStripeSecretKey(), {
      apiVersion: "2026-07-29.dahlia",
      typescript: true,
    });
  }
  return stripeSingleton;
}
