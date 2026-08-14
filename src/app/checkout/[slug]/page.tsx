import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/profile";
import { getProfileDisplayName } from "@/types/profile";
import { loadCheckoutReviewBySlug } from "@/lib/commerce/checkoutReview";
import { formatCents } from "@/lib/commerce/money";
import { currentUserOwnsGuide } from "@/lib/commerce/ownership";
import { formatGuideDate } from "@/lib/guides/format";
import {
  loginHref,
  DASHBOARD_PURCHASES_PATH,
  checkoutPathForSlug,
} from "@/lib/routes";
import { SITE_NAME } from "@/lib/branding";
import { Button } from "@/components/ui/Button";
import { StartCheckoutButton } from "@/components/checkout/StartCheckoutButton";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Review your ShareMint guide purchase before secure payment.",
};

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function CheckoutReviewPage({ params }: PageProps) {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const checkoutPath = checkoutPathForSlug(slug);

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect(loginHref(checkoutPath));
  }

  const review = await loadCheckoutReviewBySlug(slug);
  if (!review.ok) {
    if (review.code === "not_found") {
      notFound();
    }
    return (
      <main className="min-h-screen bg-slate-50/50">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="rounded-2xl bg-white p-6 text-sm text-slate-600 ring-1 ring-slate-100">
            {review.message}
          </p>
          <Button href="/browse" className="mt-6" variant="secondary">
            Back to marketplace
          </Button>
        </div>
      </main>
    );
  }

  const { guide, creatorName, thumbnailUrl, totalCents, currency } = review;
  const alreadyOwned = await currentUserOwnsGuide(guide.id);
  const buyerName = getProfileDisplayName(currentUser.profile, currentUser.email);
  const guidePath = `/guides/${guide.slug}`;

  return (
    <main className="min-h-screen bg-slate-50/50 pb-16">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <Link
          href={guidePath}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to guide
        </Link>

        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {SITE_NAME} checkout
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Review your purchase
          </h1>
          <p className="mt-2 text-sm text-amber-800 rounded-xl bg-amber-50 px-4 py-3 ring-1 ring-amber-200/70">
            Review your order below. You will be redirected to Stripe to pay —
            payment is confirmed by a verified webhook, not by this page alone.
          </p>
        </header>

        <section className="overflow-hidden rounded-2xl bg-white shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
          <div className="grid gap-6 p-6 sm:grid-cols-[160px_1fr] sm:p-8">
            {thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={thumbnailUrl}
                alt=""
                className="aspect-[16/10] w-full rounded-xl object-cover sm:h-28 sm:w-40"
              />
            ) : (
              <div className="flex aspect-[16/10] w-full items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 via-brand-600 to-teal-400 text-sm font-medium text-white sm:h-28 sm:w-40">
                Guide
              </div>
            )}

            <div className="min-w-0 space-y-2">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {guide.category ?? "Uncategorised"}
              </p>
              <h2 className="text-xl font-semibold text-slate-900">{guide.title}</h2>
              <p className="text-sm text-slate-600">by {creatorName}</p>
              {guide.published_at ? (
                <p className="text-xs text-slate-500">
                  Published {formatGuideDate(guide.published_at)}
                </p>
              ) : null}
              {guide.short_description ? (
                <p className="line-clamp-3 text-sm text-slate-500">
                  {guide.short_description}
                </p>
              ) : null}
            </div>
          </div>

          <div className="border-t border-slate-100 px-6 py-5 sm:px-8">
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Buyer</dt>
                <dd className="font-medium text-slate-900">{buyerName}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Account</dt>
                <dd className="truncate font-medium text-slate-900">
                  {currentUser.email}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Subtotal</dt>
                <dd className="font-medium text-slate-900">
                  {formatCents(totalCents, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3">
                <dt className="text-base font-semibold text-slate-900">Total</dt>
                <dd className="text-base font-bold text-slate-900">
                  {formatCents(totalCents, currency)}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {alreadyOwned ? (
          <div className="mt-6 rounded-2xl bg-emerald-50 px-5 py-4 text-sm text-emerald-800 ring-1 ring-emerald-200/70">
            You already own this guide.{" "}
            <Link
              href={DASHBOARD_PURCHASES_PATH}
              className="font-semibold underline underline-offset-2"
            >
              View your purchases
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4 rounded-2xl bg-white p-6 ring-1 ring-slate-100 sm:p-8">
            <div className="flex items-start gap-3 text-sm text-slate-600">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-brand-600"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-slate-900">Ready for secure payment</p>
                <p className="mt-1">
                  ShareMint will create a pending order server-side and redirect
                  you to Stripe Checkout. Card details are entered on Stripe —
                  never on ShareMint.
                </p>
              </div>
            </div>

            <StartCheckoutButton
              guideId={guide.id}
              checkoutPath={checkoutPath}
            />
          </div>
        )}
      </div>
    </main>
  );
}
