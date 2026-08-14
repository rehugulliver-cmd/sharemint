import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireCreator } from "@/lib/profile";
import { getGuideById } from "@/lib/guides/service";
import { GuideStatusBadge } from "@/components/dashboard/GuideStatusBadge";
import { GuidePreview } from "@/components/dashboard/GuidePreview";
import { GuideDetails } from "@/components/dashboard/GuideDetails";
import { DashboardCard } from "@/components/dashboard/DashboardCard";

export const metadata: Metadata = {
  title: "Preview Guide",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

/**
 * Full-page creator preview — resembles the eventual public marketplace
 * guide page (reusing the same `GuideCard`/`GuideDetails` components buyers
 * will see) with a clear draft/archived banner so creators never mistake a
 * preview for a live listing.
 */
export default async function GuidePreviewPage({ params }: PageProps) {
  const { id } = await params;
  const currentUser = await requireCreator();

  const guide = await getGuideById(id);
  if (!guide) {
    notFound();
  }

  const displayName =
    currentUser.profile?.username?.trim() ||
    currentUser.email.split("@")[0] ||
    "Creator";

  return (
    <main className="bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href={`/dashboard/creator/guides/${guide.id}`}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-brand-600 dark:text-slate-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Edit
        </Link>

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Marketplace Preview
          </h1>
          <GuideStatusBadge status={guide.status} />
        </div>

        <GuidePreview guide={guide} creatorDisplayName={displayName} className="mb-8" />

        <DashboardCard title="Full Details">
          <GuideDetails guide={guide} creatorDisplayName={displayName} className="max-w-2xl" />
        </DashboardCard>
      </div>
    </main>
  );
}
