import type { Metadata } from "next";
import { AffiliateNav } from "@/components/affiliate/AffiliateNav";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { requireAffiliate } from "@/lib/profile";
import { getAffiliateEarningsSummary } from "@/lib/affiliate/earnings";
import { formatCents } from "@/lib/commerce/money";

export const metadata: Metadata = {
  title: "Affiliate Earnings",
};

export default async function AffiliateEarningsPage() {
  await requireAffiliate();

  let summary: Awaited<ReturnType<typeof getAffiliateEarningsSummary>> | null =
    null;
  let loadError = false;
  try {
    summary = await getAffiliateEarningsSummary();
  } catch {
    loadError = true;
  }

  const currency = summary?.currency ?? "NZD";

  return (
    <main className="space-y-8">
      <AffiliateNav />
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Affiliate earnings
        </h1>
        <p className="mt-1 text-slate-500">
          Aggregated performance from your referral links. Customer personal
          information is never shown.
        </p>
      </div>

      {loadError ? (
        <DashboardCard>
          <p className="text-sm text-slate-600" role="alert">
            We couldn&apos;t load earnings right now.
          </p>
        </DashboardCard>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DashboardCard>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Total clicks
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {summary?.clicks ?? 0}
            </p>
          </DashboardCard>
          <DashboardCard>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Conversions
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {summary?.conversions ?? 0}
            </p>
          </DashboardCard>
          <DashboardCard>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Conversion rate
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {(summary?.conversionRate ?? 0).toFixed(2)}%
            </p>
          </DashboardCard>
          <DashboardCard>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Gross sales referred
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatCents(summary?.grossSalesReferredCents ?? 0, currency)}
            </p>
          </DashboardCard>
          <DashboardCard>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Pending commission
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatCents(summary?.pendingCommissionCents ?? 0, currency)}
            </p>
          </DashboardCard>
          <DashboardCard>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Available commission
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatCents(summary?.availableCommissionCents ?? 0, currency)}
            </p>
          </DashboardCard>
          <DashboardCard>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Paid commission
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatCents(summary?.paidCommissionCents ?? 0, currency)}
            </p>
          </DashboardCard>
        </div>
      )}
    </main>
  );
}
