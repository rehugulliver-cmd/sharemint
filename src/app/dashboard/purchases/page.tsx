import type { Metadata } from "next";
import Link from "next/link";
import { Download, ShoppingBag } from "lucide-react";
import { AccountSection } from "@/components/account/AccountSection";
import { Button } from "@/components/ui/Button";
import { formatGuidePrice, formatGuideDate } from "@/lib/guides/format";
import { getPurchasesForCurrentUser } from "@/lib/purchases/service";
import { requireUser } from "@/lib/profile";
import { ORDER_STATUS } from "@/lib/commerce/orderStatus";

export const metadata: Metadata = {
  title: "My Purchases",
};

function statusLabel(status: string | null): string {
  switch (status) {
    case ORDER_STATUS.PAID:
      return "Paid";
    case ORDER_STATUS.PENDING:
      return "Processing";
    case ORDER_STATUS.REFUNDED:
      return "Refunded";
    case ORDER_STATUS.FAILED:
      return "Failed";
    case ORDER_STATUS.CANCELLED:
      return "Cancelled";
    default:
      return "Unknown";
  }
}

export default async function PurchasesPage() {
  await requireUser();

  let purchases: Awaited<ReturnType<typeof getPurchasesForCurrentUser>> = [];
  let loadError = false;

  try {
    purchases = await getPurchasesForCurrentUser();
  } catch {
    loadError = true;
  }

  return (
    <main className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          My Purchases
        </h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Guides you have paid for, with secure download access after confirmation.
        </p>
      </div>

      <AccountSection title="Purchase history">
        {loadError ? (
          <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-slate-100" role="alert">
            <p className="text-sm text-slate-600">
              We couldn&apos;t load your purchases right now. Please try again shortly.
            </p>
          </div>
        ) : purchases.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white px-6 py-16 text-center shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <ShoppingBag className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              No purchases yet
            </h2>
            <p className="mt-2 max-w-sm text-sm text-slate-500">
              When you buy a guide, it will show up here with download access.
            </p>
            <Button href="/browse" className="mt-6">
              Browse Guides
            </Button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
            {purchases.map((purchase) => (
              <li
                key={purchase.id}
                className="flex flex-wrap items-center gap-4 px-5 py-4"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {purchase.guide?.coverImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={purchase.guide.coverImageUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                      PDF
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  {purchase.guide?.slug ? (
                    <Link
                      href={`/guides/${purchase.guide.slug}`}
                      className="font-medium text-slate-900 hover:text-brand-600"
                    >
                      {purchase.guide.title}
                    </Link>
                  ) : (
                    <p className="font-medium text-slate-900">
                      {purchase.guide?.title ?? "Guide"}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-slate-500">
                    Purchased {formatGuideDate(purchase.purchasedAt)}
                    {purchase.guide?.category ? ` · ${purchase.guide.category}` : ""}
                    {" · "}
                    {statusLabel(purchase.status)}
                  </p>
                </div>

                <p className="text-sm font-semibold text-slate-900">
                  {formatGuidePrice(purchase.amount, purchase.currency)}
                </p>

                {purchase.canDownload && purchase.guide ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    href={`/api/guides/${purchase.guide.id}/download`}
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </AccountSection>
    </main>
  );
}
