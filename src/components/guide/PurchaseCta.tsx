"use client";

import { Bookmark, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SaveGuideButton } from "@/components/guide/SaveGuideButton";
import { formatGuidePrice } from "@/lib/guides/format";
import { checkoutPathForSlug } from "@/lib/routes";
import { DASHBOARD_PURCHASES_PATH, loginHref } from "@/lib/routes";
import { SITE_NAME } from "@/lib/branding";
import { cn } from "@/lib/utils";

type PurchaseCtaProps = {
  guideId: string;
  guideSlug: string;
  guidePath: string;
  price: number | null;
  currency: string;
  isAuthenticated: boolean;
  isSaved: boolean;
  alreadyOwned: boolean;
  className?: string;
};

/**
 * Buyer entry to the checkout review foundation.
 * Does not create orders, Stripe sessions, or financial records.
 */
export function PurchaseCta({
  guideId,
  guideSlug,
  guidePath,
  price,
  currency,
  isAuthenticated,
  isSaved,
  alreadyOwned,
  className,
}: PurchaseCtaProps) {
  const isFree = price === 0;
  const checkoutPath = checkoutPathForSlug(guideSlug);

  return (
    <aside
      className={cn(
        "rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 sm:p-8 lg:sticky lg:top-24 lg:self-start",
        className,
      )}
      aria-label="Purchase options"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {SITE_NAME} digital guide
      </p>
      <p
        className={cn(
          "mt-2 text-3xl font-bold",
          isFree ? "text-brand-600" : "text-slate-900",
        )}
      >
        {formatGuidePrice(price, currency)}
      </p>

      <div className="mt-6 space-y-3">
        {alreadyOwned ? (
          <Button size="lg" className="w-full" href={DASHBOARD_PURCHASES_PATH}>
            View My Purchase
          </Button>
        ) : !isAuthenticated ? (
          <Button size="lg" className="w-full" href={loginHref(checkoutPath)}>
            Sign in to continue
          </Button>
        ) : (
          <Button size="lg" className="w-full" href={checkoutPath}>
            Continue to Checkout
          </Button>
        )}

        <SaveGuideButton
          guideId={guideId}
          guidePath={guidePath}
          initiallySaved={isSaved}
          isAuthenticated={isAuthenticated}
          variant="button"
        />
      </div>

      <ul className="mt-6 space-y-3 border-t border-slate-100 pt-6">
        <li className="flex items-start gap-3 text-sm text-slate-600">
          <Bookmark className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
          <span>
            <strong className="font-medium text-slate-900">No charge yet</strong>
            {" "}— checkout review only; payment comes later
          </span>
        </li>
        <li className="flex items-start gap-3 text-sm text-slate-600">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
          <span>
            <strong className="font-medium text-slate-900">Private PDF</strong>
            {" "}— the guide file stays protected until purchase is completed
          </span>
        </li>
      </ul>
    </aside>
  );
}
