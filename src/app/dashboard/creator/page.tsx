import type { Metadata } from "next";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSection } from "@/components/dashboard/DashboardSection";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { GuideManagementTable } from "@/components/dashboard/GuideManagementTable";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import { CreatorFinanceNav } from "@/components/dashboard/CreatorFinanceNav";
import { requireCreator } from "@/lib/profile";
import { getCreatorGuides } from "@/lib/guides/service";
import { getCreatorEarningsSummary } from "@/lib/commerce/earnings";
import { formatCents } from "@/lib/commerce/money";
import { getProfileDisplayName } from "@/types/profile";
import { getInitials } from "@/lib/utils";
import {
  CREATOR_EARNINGS_PATH,
  CREATOR_PAYOUTS_PATH,
  CREATOR_UPLOAD_PATH,
} from "@/lib/routes";

export const metadata: Metadata = {
  title: "My Guides",
  description: "Manage your digital products.",
};

export default async function CreatorDashboardPage() {
  const currentUser = await requireCreator();
  const displayName = getProfileDisplayName(
    currentUser.profile,
    currentUser.email,
  );

  // Single user-scoped query — RLS restricts rows to this creator only.
  const guides = await getCreatorGuides();
  const publishedCount = guides.filter((g) => g.status === "published").length;
  const draftCount = guides.filter((g) => g.status === "draft").length;

  let earnings: Awaited<ReturnType<typeof getCreatorEarningsSummary>> | null =
    null;
  try {
    earnings = await getCreatorEarningsSummary();
  } catch {
    earnings = null;
  }

  const currency = earnings?.currency ?? "NZD";

  return (
    <main>
      <CreatorFinanceNav />

      <DashboardHeader
        profile={{
          name: displayName,
          initials: getInitials(displayName),
          avatarColor: "bg-brand-500",
        }}
        subtitle="Manage your guides from your ShareMint account."
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <DashboardCard>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Total guides
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{guides.length}</p>
        </DashboardCard>
        <DashboardCard>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Published
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{publishedCount}</p>
        </DashboardCard>
        <DashboardCard>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Drafts
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{draftCount}</p>
        </DashboardCard>
      </div>

      <DashboardSection
        title="My Guides"
        description="Manage your draft, published, and archived guides."
        action={
          <Button href={CREATOR_UPLOAD_PATH} size="lg">
            <Upload className="h-4 w-4" />
            Create New Guide
          </Button>
        }
      >
        {guides.length === 0 ? (
          <DashboardEmptyState
            title="Create your first guide"
            description="Start sharing your expertise and earning from digital guides today."
            actionLabel="Create Your First Guide"
            actionHref={CREATOR_UPLOAD_PATH}
          />
        ) : (
          <GuideManagementTable guides={guides} />
        )}
      </DashboardSection>

      <DashboardCard title="Earnings summary" className="mt-8">
        {!earnings || earnings.saleCount === 0 ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-500">No sales yet.</p>
            <div className="flex flex-wrap gap-2">
              <Button href={CREATOR_EARNINGS_PATH} variant="secondary" size="sm">
                View earnings
              </Button>
              <Button href={CREATOR_PAYOUTS_PATH} variant="secondary" size="sm">
                Payouts
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Total sales
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {earnings.saleCount}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Creator earnings
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {formatCents(earnings.creatorEarningsCents, currency)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Pending
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {formatCents(earnings.pendingCents, currency)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Available
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {formatCents(earnings.availableCents, currency)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Affiliate commissions
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {formatCents(earnings.affiliateCommissionCents, currency)}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button href={CREATOR_EARNINGS_PATH} variant="secondary" size="sm">
                View earnings
              </Button>
              <Button href={CREATOR_PAYOUTS_PATH} variant="secondary" size="sm">
                Payouts
              </Button>
            </div>
          </div>
        )}
      </DashboardCard>
    </main>
  );
}
