import type { Metadata } from "next";
import { CreatorFinanceNav } from "@/components/dashboard/CreatorFinanceNav";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { DashboardSection } from "@/components/dashboard/DashboardSection";
import { Button } from "@/components/ui/Button";
import { requireCreator } from "@/lib/profile";
import {
  getCreatorEarningsSummary,
  getCreatorLedgerEntries,
} from "@/lib/commerce/earnings";
import { formatCents } from "@/lib/commerce/money";
import { formatGuideDate } from "@/lib/guides/format";
import { CREATOR_PAYOUTS_PATH } from "@/lib/routes";
import { LEDGER_ENTRY_STATUS, LEDGER_ENTRY_TYPE } from "@/lib/commerce/allocation";

export const metadata: Metadata = {
  title: "Creator Earnings",
  description: "Your ShareMint sales and earnings ledger.",
};

function statusLabel(status: string): string {
  switch (status) {
    case LEDGER_ENTRY_STATUS.PENDING:
      return "Pending";
    case LEDGER_ENTRY_STATUS.AVAILABLE:
      return "Available";
    case LEDGER_ENTRY_STATUS.PAID:
      return "Paid";
    case LEDGER_ENTRY_STATUS.REVERSED:
      return "Reversed";
    default:
      return status;
  }
}

export default async function CreatorEarningsPage() {
  await requireCreator();

  let summary: Awaited<ReturnType<typeof getCreatorEarningsSummary>> | null =
    null;
  let entries: Awaited<ReturnType<typeof getCreatorLedgerEntries>> = [];
  let loadError = false;

  try {
    [summary, entries] = await Promise.all([
      getCreatorEarningsSummary(),
      getCreatorLedgerEntries(),
    ]);
  } catch {
    loadError = true;
  }

  const currency = summary?.currency ?? "NZD";
  const hasSales = (summary?.saleCount ?? 0) > 0;

  return (
    <main>
      <CreatorFinanceNav />

      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Earnings
        </h1>
        <p className="mt-1 text-slate-500">
          Authoritative ledger of your guide sales. Balances are derived from
          financial records — not editable from the browser.
        </p>
      </div>

      {loadError ? (
        <DashboardCard>
          <p className="text-sm text-slate-600" role="alert">
            We couldn&apos;t load your earnings right now. Please try again shortly.
          </p>
        </DashboardCard>
      ) : (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <DashboardCard>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Total sales
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {summary?.saleCount ?? 0}
              </p>
            </DashboardCard>
            <DashboardCard>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Gross revenue
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatCents(summary?.grossRevenueCents ?? 0, currency)}
              </p>
            </DashboardCard>
            <DashboardCard>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                ShareMint fees
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatCents(summary?.platformFeeCents ?? 0, currency)}
              </p>
            </DashboardCard>
            <DashboardCard>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Creator earnings
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatCents(summary?.creatorEarningsCents ?? 0, currency)}
              </p>
            </DashboardCard>
          </div>

          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <DashboardCard>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Pending
              </p>
              <p className="mt-2 text-xl font-semibold text-slate-900">
                {formatCents(summary?.pendingCents ?? 0, currency)}
              </p>
            </DashboardCard>
            <DashboardCard>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Available
              </p>
              <p className="mt-2 text-xl font-semibold text-slate-900">
                {formatCents(summary?.availableCents ?? 0, currency)}
              </p>
            </DashboardCard>
            <DashboardCard>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Paid out
              </p>
              <p className="mt-2 text-xl font-semibold text-slate-900">
                {formatCents(summary?.paidCents ?? 0, currency)}
              </p>
            </DashboardCard>
          </div>

          <div className="mb-6 flex justify-end">
            <Button href={CREATOR_PAYOUTS_PATH} variant="secondary">
              View payouts
            </Button>
          </div>

          <DashboardSection
            title="Ledger"
            description="Each confirmed sale creates an immutable ledger entry."
          >
            {!hasSales ? (
              <DashboardCard>
                <p className="text-sm text-slate-500">No sales yet.</p>
              </DashboardCard>
            ) : (
              <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
                {entries.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex flex-wrap items-center gap-3 px-5 py-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-slate-900">
                        {entry.guideTitle ?? "Guide sale"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {entry.entryType === LEDGER_ENTRY_TYPE.REVERSAL
                          ? "Reversal"
                          : "Sale"}
                        {" · "}
                        {statusLabel(entry.status)}
                        {" · "}
                        {formatGuideDate(entry.createdAt)}
                        {entry.affiliateCommissionCents > 0
                          ? ` · Affiliate ${formatCents(entry.affiliateCommissionCents, entry.currency)}`
                          : ""}
                      </p>
                    </div>
                    <div className="text-right text-sm">
                      <p className="font-semibold text-slate-900">
                        {formatCents(entry.creatorAmountCents, entry.currency)}
                      </p>
                      <p className="text-xs text-slate-500">
                        Gross {formatCents(entry.grossAmountCents, entry.currency)}
                        {" · Fee "}
                        {formatCents(entry.platformFeeCents, entry.currency)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </DashboardSection>
        </>
      )}
    </main>
  );
}
