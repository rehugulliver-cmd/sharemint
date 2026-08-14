"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { DASHBOARD_PURCHASES_PATH, loginHref } from "@/lib/routes";

type StartCheckoutButtonProps = {
  guideId: string;
  checkoutPath: string;
};

type CheckoutApiResponse = {
  ok?: boolean;
  alreadyOwned?: boolean;
  freeGrant?: boolean;
  checkoutUrl?: string | null;
  redirectUrl?: string;
  message?: string;
  code?: string;
};

/**
 * Starts the existing secure POST /api/checkout path with `{ guideId }` only.
 * Never sends price/currency. Redirects to Stripe when a Checkout Session URL
 * is returned; free grants / already-owned go to My Purchases.
 */
export function StartCheckoutButton({
  guideId,
  checkoutPath,
}: StartCheckoutButtonProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handlePay() {
    setError(null);
    startTransition(async () => {
      try {
        const response = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guideId }),
        });

        const payload = (await response.json()) as CheckoutApiResponse;

        if (response.status === 401) {
          window.location.href = loginHref(checkoutPath);
          return;
        }

        if (!response.ok || !payload.ok) {
          setError(
            payload.message ??
              "Checkout could not be started. Please try again.",
          );
          return;
        }

        if (payload.alreadyOwned && payload.redirectUrl) {
          window.location.href = payload.redirectUrl;
          return;
        }

        if (payload.freeGrant) {
          window.location.href = payload.redirectUrl ?? DASHBOARD_PURCHASES_PATH;
          return;
        }

        if (payload.checkoutUrl) {
          window.location.href = payload.checkoutUrl;
          return;
        }

        setError("Checkout could not be started. Please try again.");
      } catch {
        setError("Checkout could not be started. Please try again.");
      }
    });
  }

  return (
    <div className="space-y-3">
      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={isPending}
        onClick={handlePay}
      >
        {isPending ? "Starting secure checkout…" : "Pay securely"}
      </Button>
      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
