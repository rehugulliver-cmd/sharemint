import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";
import { requireCreator } from "@/lib/profile";
import { getGuideById } from "@/lib/guides/service";
import { getPublishReadiness } from "@/lib/guides/validation";
import { formatGuideDate } from "@/lib/guides/format";
import { GuideForm } from "@/components/dashboard/GuideForm";
import { GuideStatusActions } from "@/components/dashboard/GuideStatusActions";
import { GuideStatusBadge } from "@/components/dashboard/GuideStatusBadge";
import { GuidePreview } from "@/components/dashboard/GuidePreview";
import { GuideFileManager } from "@/components/dashboard/GuideFileManager";
import { PublishReadiness } from "@/components/dashboard/PublishReadiness";
import { DashboardCard } from "@/components/dashboard/DashboardCard";

export const metadata: Metadata = {
  title: "Manage Guide",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

function statusNotice(status: string) {
  if (status === "draft") {
    return "Draft — Not visible in marketplace.";
  }
  if (status === "published") {
    return "Published — Visible in marketplace.";
  }
  return "Archived — Hidden from the marketplace. Restore it to continue editing as a draft.";
}

export default async function GuideManagementPage({ params }: PageProps) {
  const { id } = await params;
  const currentUser = await requireCreator();

  // getGuideById returns null for both "doesn't exist" and "belongs to
  // another creator" — both cases render an identical 404.
  const guide = await getGuideById(id);

  if (!guide) {
    notFound();
  }

  const displayName =
    currentUser.profile?.username?.trim() ||
    currentUser.email.split("@")[0] ||
    "Creator";

  const creatorActive = Boolean(currentUser.profile?.creator_enabled);
  const creatorNotSuspended = currentUser.profile?.creator_status !== "suspended";
  const checklistReady = getPublishReadiness(guide).every((item) => item.met);
  const canPublish =
    guide.status === "draft" &&
    checklistReady &&
    creatorActive &&
    creatorNotSuspended &&
    !guide.admin_suspended;

  return (
    <main className="bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/dashboard/creator"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-brand-600 dark:text-slate-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Guides
        </Link>

        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                {guide.title}
              </h1>
              <GuideStatusBadge status={guide.status} />
            </div>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              {statusNotice(guide.status)}
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Created {formatGuideDate(guide.created_at)} · Last updated{" "}
              {formatGuideDate(guide.updated_at)}
            </p>
          </div>
          <GuideStatusActions
            guideId={guide.id}
            status={guide.status}
            canPublish={canPublish}
          />
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <GuideForm guide={guide} />
          </div>

          <div className="space-y-6">
            <DashboardCard>
              <PublishReadiness
                guide={guide}
                creatorActive={creatorActive}
                creatorNotSuspended={creatorNotSuspended}
              />
            </DashboardCard>

            <DashboardCard
              title="Marketplace Preview"
              action={
                <Link
                  href={`/dashboard/creator/guides/${guide.id}/preview`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Full preview
                </Link>
              }
            >
              <GuidePreview guide={guide} creatorDisplayName={displayName} />
            </DashboardCard>

            <DashboardCard title="Files">
              <GuideFileManager
                guideId={guide.id}
                creatorId={guide.creator_id}
                pdfPath={guide.pdf_path}
                thumbnailPath={guide.thumbnail_path}
              />
            </DashboardCard>
          </div>
        </div>
      </div>
    </main>
  );
}
