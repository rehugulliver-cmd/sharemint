import type { Metadata } from "next";
import { Bookmark } from "lucide-react";
import { AccountSection } from "@/components/account/AccountSection";
import { GuideCard } from "@/components/browse/GuideCard";
import { Button } from "@/components/ui/Button";
import { toBrowseGuide } from "@/lib/guides/mappers";
import { getCreatorDisplayNames } from "@/lib/guides/service";
import { requireUser } from "@/lib/profile";
import { getSavedGuidesForCurrentUser } from "@/lib/savedGuides/service";

export const metadata: Metadata = {
  title: "Saved Guides",
};

export default async function SavedGuidesPage() {
  await requireUser();

  let items: Awaited<ReturnType<typeof getSavedGuidesForCurrentUser>> = [];
  let loadError = false;

  try {
    items = await getSavedGuidesForCurrentUser();
  } catch {
    loadError = true;
  }

  const creatorNames = await getCreatorDisplayNames(
    items.map((item) => item.guide.creator_id),
  );

  return (
    <main className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Saved Guides
        </h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Guides you&apos;ve saved for later — private to your ShareMint account.
        </p>
      </div>

      <AccountSection title="Wishlist">
        {loadError ? (
          <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-slate-100" role="alert">
            <p className="text-sm text-slate-600">
              We couldn&apos;t load your saved guides right now. Please try again shortly.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white px-6 py-16 text-center shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Bookmark className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              No saved guides yet
            </h2>
            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Save guides from the marketplace to find them here later.
            </p>
            <Button href="/browse" className="mt-6">
              Browse Guides
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <GuideCard
                key={item.guide.id}
                guide={toBrowseGuide(
                  item.guide,
                  creatorNames[item.guide.creator_id] ?? "Creator",
                )}
              />
            ))}
          </div>
        )}
      </AccountSection>
    </main>
  );
}
