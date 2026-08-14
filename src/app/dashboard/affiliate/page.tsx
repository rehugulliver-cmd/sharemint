import type { Metadata } from "next";
import { AffiliateNav } from "@/components/affiliate/AffiliateNav";
import { AccountSection } from "@/components/account/AccountSection";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { Button } from "@/components/ui/Button";
import { requireAffiliate } from "@/lib/profile";
import { getAffiliateEarningsSummary } from "@/lib/affiliate/earnings";
import { formatCents } from "@/lib/commerce/money";
import {
  DASHBOARD_AFFILIATE_EARNINGS_PATH,
  DASHBOARD_AFFILIATE_GUIDES_PATH,
  DASHBOARD_AFFILIATE_LINKS_PATH,
} from "@/lib/routes";

export const metadata: Metadata = {
  title: "My Affiliate Centre",
};

export default async function AffiliateCentrePage() {
  await requireAffiliate();

  let summary: Awaited<ReturnType<typeof getAffiliateEarningsSummary>> | null =
    null;
  try {
    summary = await getAffiliateEarningsSummary();
  } catch {
    summary = null;
  }

  const currency = summary?.currency ?? "NZD";
  const hasActivity =
    (summary?.clicks ?? 0) > 0 || (summary?.conversions ?? 0) > 0;

  return (
    <main className="space-y-8">
      <AffiliateNav />
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Affiliate overview
        </h1>
        <p className="mt-1 text-slate-500">
          Promote published guides with your referral links and earn commission
          on attributed sales.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Clicks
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
      </div>

      {!hasActivity ? (
        <AccountSection title="Get started">
          <DashboardCard>
            <p className="text-sm text-slate-500">
              No affiliate activity yet. Browse promotable guides and create your
              first referral link.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button href={DASHBOARD_AFFILIATE_GUIDES_PATH}>Promote Guides</Button>
              <Button href={DASHBOARD_AFFILIATE_LINKS_PATH} variant="secondary">
                My Links
              </Button>
            </div>
          </DashboardCard>
        </AccountSection>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button href={DASHBOARD_AFFILIATE_GUIDES_PATH} variant="secondary">
            Promote Guides
          </Button>
          <Button href={DASHBOARD_AFFILIATE_LINKS_PATH} variant="secondary">
            My Links
          </Button>
          <Button href={DASHBOARD_AFFILIATE_EARNINGS_PATH} variant="secondary">
            Earnings
          </Button>
        </div>
      )}
    </main>
  );
}
