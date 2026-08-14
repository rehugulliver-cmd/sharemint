import type { Metadata } from "next";
import { CreatorFinanceNav } from "@/components/dashboard/CreatorFinanceNav";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { DashboardSection } from "@/components/dashboard/DashboardSection";
import { Button } from "@/components/ui/Button";
import { requireCreator } from "@/lib/profile";
import {
  canCreatorReceivePayout,
  getCreatorConnectSnapshot,
  getCreatorPayoutHistory,
} from "@/lib/commerce/earnings";
import { formatCents } from "@/lib/commerce/money";
import { formatGuideDate } from "@/lib/guides/format";
import { CREATOR_EARNINGS_PATH } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Creator Payouts",
  description: "Stripe Connect payout preparation for ShareMint creators.",
};

export default async function CreatorPayoutsPage() {
  await requireCreator();

  let connect: Awaited<ReturnType<typeof getCreatorConnectSnapshot>> | null =
    null;
  let eligibility: Awaited<ReturnType<typeof canCreatorReceivePayout>> | null =
    null;
  let payouts: Awaited<ReturnType<typeof getCreatorPayoutHistory>> = [];
  let loadError = false;

  try {
    [connect, eligibility, payouts] = await Promise.all([
      getCreatorConnectSnapshot(),
      canCreatorReceivePayout(),
      getCreatorPayoutHistory(),
    ]);
  } catch {
    loadError = true;
  }

  return (
    <main>
      <CreatorFinanceNav />

      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Payouts
        </h1>
        <p className="mt-1 text-slate-500">
          Connect a Stripe account to receive creator earnings. ShareMint never
          stores bank details or identity documents.
        </p>
      </div>

      {loadError ? (
        <DashboardCard>
          <p className="text-sm text-slate-600" role="alert">
            We couldn&apos;t load payout information right now. Please try again
            shortly.
          </p>
        </DashboardCard>
      ) : (
        <>
          <DashboardCard title="Stripe Connect" className="mb-8">
            {connect?.accountId ? (
              <div className="space-y-2 text-sm text-slate-600">
                <p>
                  Connected account:{" "}
                  <span className="font-mono text-slate-900">
                    {connect.accountId}
                  </span>
                </p>
                <p>
                  Details submitted:{" "}
                  {connect.detailsSubmitted ? "Yes" : "No"}
                </p>
                <p>
                  Payouts enabled: {connect.payoutsEnabled ? "Yes" : "No"}
                </p>
                <Button comingSoon className="mt-4" variant="secondary">
                  Manage Payout Account
                </Button>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-slate-600">
                <p>
                  Stripe Connect onboarding is not configured for this
                  environment yet. No payout account is linked.
                </p>
                <p>
                  When Connect is enabled in test mode, you will be able to
                  connect a Stripe account from this page.
                </p>
                <Button comingSoon className="mt-2">
                  Connect Stripe Account
                </Button>
              </div>
            )}
          </DashboardCard>

          <DashboardCard title="Payout eligibility" className="mb-8">
            <p className="text-sm text-slate-600">
              Available balance:{" "}
              <strong className="text-slate-900">
                {formatCents(
                  eligibility?.availableCents ?? 0,
                  "NZD",
                )}
              </strong>
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Minimum payout (config):{" "}
              {formatCents(eligibility?.minimumPayoutCents ?? 0, "NZD")}
            </p>
            {eligibility?.canReceive ? (
              <p className="mt-3 text-sm font-medium text-brand-700">
                Eligible for payout (payouts are not enabled yet).
              </p>
            ) : (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
                {(eligibility?.reasons ?? ["Payouts are not available."]).map(
                  (reason) => (
                    <li key={reason}>{reason}</li>
                  ),
                )}
              </ul>
            )}
            <div className="mt-4">
              <Button href={CREATOR_EARNINGS_PATH} variant="secondary">
                View earnings ledger
              </Button>
            </div>
          </DashboardCard>

          <DashboardSection
            title="Payout history"
            description="Completed Stripe transfers will appear here. No sample payouts are shown."
          >
            {payouts.length === 0 ? (
              <DashboardCard>
                <p className="text-sm text-slate-500">No payouts yet.</p>
              </DashboardCard>
            ) : (
              <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
                {payouts.map((payout) => (
                  <li
                    key={payout.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {formatCents(payout.amountCents, payout.currency)}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatGuideDate(payout.createdAt)} · {payout.status}
                        {payout.stripeTransferId
                          ? ` · ${payout.stripeTransferId}`
                          : ""}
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
