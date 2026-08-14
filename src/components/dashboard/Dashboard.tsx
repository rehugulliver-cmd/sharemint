import { Bookmark, Mail, Share2, ShoppingBag, Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DashboardCard } from "./DashboardCard";
import { DashboardHeader } from "./DashboardHeader";
import { DashboardSection } from "./DashboardSection";
import { DashboardEmptyState } from "./DashboardEmptyState";
import { FeatureCtaCard } from "./FeatureCtaCard";
import { GuideManagementTable } from "./GuideManagementTable";
import { SignOutButton } from "./SignOutButton";
import {
  CREATOR_ONBOARDING_PATH,
  CREATOR_UPLOAD_PATH,
  DASHBOARD_AFFILIATE_PATH,
  DASHBOARD_AFFILIATE_ONBOARDING_PATH,
  DASHBOARD_PURCHASES_PATH,
  DASHBOARD_SAVED_PATH,
  DASHBOARD_SETTINGS_PATH,
} from "@/lib/routes";
import { getInitials } from "@/lib/utils";
import type { GuideListItem } from "@/lib/guides/types";

type DashboardProps = {
  email: string;
  displayName: string;
  creatorEnabled: boolean;
  affiliateEnabled: boolean;
  guides: GuideListItem[];
  savedCount: number;
  purchaseCount: number;
};

/**
 * Single dashboard for every ShareMint account. Capabilities (creator /
 * affiliate) adapt from profile flags — never from separate Auth identities.
 * Financial sections stay empty/coming-soon until real commerce exists.
 */
export function Dashboard({
  email,
  displayName,
  creatorEnabled,
  affiliateEnabled,
  guides,
  savedCount,
  purchaseCount,
}: DashboardProps) {
  const publishedCount = guides.filter((g) => g.status === "published").length;
  const draftCount = guides.filter((g) => g.status === "draft").length;

  return (
    <div>
      <DashboardHeader
        profile={{
          name: displayName,
          initials: getInitials(displayName),
          avatarColor: "bg-brand-500",
        }}
        subtitle="This is your ShareMint account — browse, buy, create, and affiliate from one login."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Purchases
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {purchaseCount}
          </p>
        </DashboardCard>
        <DashboardCard>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Saved
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {savedCount}
          </p>
        </DashboardCard>
        {creatorEnabled ? (
          <>
            <DashboardCard>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Published guides
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {publishedCount}
              </p>
            </DashboardCard>
            <DashboardCard>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Drafts
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {draftCount}
              </p>
            </DashboardCard>
          </>
        ) : (
          <>
            <DashboardCard>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Creator
              </p>
              <p className="mt-2 text-sm font-medium text-slate-700">Not activated</p>
            </DashboardCard>
            <DashboardCard>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Affiliate
              </p>
              <p className="mt-2 text-sm font-medium text-slate-700">
                {affiliateEnabled ? "Enabled" : "Not activated"}
              </p>
            </DashboardCard>
          </>
        )}
      </div>

      <DashboardCard className="mt-8">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Browse Marketplace
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Discover guides from ShareMint creators.
            </p>
          </div>
          <Button href="/browse">Browse Guides</Button>
        </div>
      </DashboardCard>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <DashboardCard title="My Purchases">
          <p className="text-sm text-slate-500">
            {purchaseCount === 0
              ? "No purchases yet. Buy a guide from Browse to see it here."
              : `You have ${purchaseCount} purchase${purchaseCount === 1 ? "" : "s"}.`}
          </p>
          <Button href={DASHBOARD_PURCHASES_PATH} variant="secondary" size="sm" className="mt-4">
            View purchases
          </Button>
        </DashboardCard>

        <DashboardCard title="Saved Guides">
          <div className="flex items-start gap-3">
            <Bookmark className="mt-0.5 h-5 w-5 text-brand-600" aria-hidden="true" />
            <div>
              <p className="text-sm text-slate-500">
                {savedCount === 0
                  ? "Save guides from the marketplace to find them later."
                  : `You have ${savedCount} saved guide${savedCount === 1 ? "" : "s"}.`}
              </p>
              <Button href={DASHBOARD_SAVED_PATH} variant="secondary" size="sm" className="mt-4">
                View saved guides
              </Button>
            </div>
          </div>
        </DashboardCard>
      </div>

      <DashboardSection
        title="My Guides"
        description={
          creatorEnabled
            ? "Manage your draft, published, and archived guides."
            : "Sell your knowledge as a digital guide — same ShareMint account."
        }
        action={
          creatorEnabled ? (
            <Button href={CREATOR_UPLOAD_PATH} size="lg">
              <Upload className="h-4 w-4" />
              Create New Guide
            </Button>
          ) : undefined
        }
      >
        {creatorEnabled ? (
          guides.length === 0 ? (
            <DashboardEmptyState
              title="Create your first guide"
              description="Start sharing your expertise and earning from digital guides today."
              actionLabel="Create Your First Guide"
              actionHref={CREATOR_UPLOAD_PATH}
            />
          ) : (
            <GuideManagementTable guides={guides} />
          )
        ) : (
          <FeatureCtaCard
            icon={Sparkles}
            title="Become a Creator"
            description="Activate creator features on this account — no second signup needed."
            actionLabel="Get Started"
            actionHref={CREATOR_ONBOARDING_PATH}
          />
        )}
      </DashboardSection>

      <DashboardSection
        title="Affiliate Centre"
        description={
          affiliateEnabled
            ? "Promote guides, manage referral links, and track commissions."
            : "Activate affiliate tools on this account — no second signup needed."
        }
      >
        {affiliateEnabled ? (
          <FeatureCtaCard
            icon={Share2}
            title="Open your Affiliate Centre"
            description="Browse promotable guides, copy referral links, and view earnings from real attributed sales."
            actionLabel="Open Affiliate Centre"
            actionHref={DASHBOARD_AFFILIATE_PATH}
          />
        ) : (
          <FeatureCtaCard
            icon={Share2}
            title="Join the Affiliate Programme"
            description="Earn commission promoting published guides with your own referral links."
            actionLabel="Activate Affiliate Tools"
            actionHref={DASHBOARD_AFFILIATE_ONBOARDING_PATH}
          />
        )}
      </DashboardSection>

      <DashboardCard title="My Account" className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                {email}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ShareMint account
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" href={DASHBOARD_SETTINGS_PATH}>
              Account settings
            </Button>
            <SignOutButton />
          </div>
        </div>
      </DashboardCard>
    </div>
  );
}
