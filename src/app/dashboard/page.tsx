import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/branding";
import { requireUser } from "@/lib/profile";
import { getProfileDisplayName } from "@/types/profile";
import { getCreatorGuides } from "@/lib/guides/service";
import { getPurchasesForCurrentUser } from "@/lib/purchases/service";
import { getSavedGuidesForCurrentUser } from "@/lib/savedGuides/service";
import { Dashboard } from "@/components/dashboard/Dashboard";

export const metadata: Metadata = {
  title: "My Dashboard",
  description: `Your ${SITE_NAME} account dashboard.`,
};

export default async function DashboardPage() {
  const currentUser = await requireUser();

  const creatorEnabled = currentUser.profile?.creator_enabled ?? false;
  const affiliateEnabled = currentUser.profile?.affiliate_enabled ?? false;

  const [guides, saved, purchases] = await Promise.all([
    creatorEnabled ? getCreatorGuides() : Promise.resolve([]),
    getSavedGuidesForCurrentUser().catch(() => []),
    getPurchasesForCurrentUser().catch(() => []),
  ]);

  return (
    <Dashboard
      email={currentUser.email}
      displayName={getProfileDisplayName(currentUser.profile, currentUser.email)}
      creatorEnabled={creatorEnabled}
      affiliateEnabled={affiliateEnabled}
      guides={guides}
      savedCount={saved.length}
      purchaseCount={purchases.length}
    />
  );
}
