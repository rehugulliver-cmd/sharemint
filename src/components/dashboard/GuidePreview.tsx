import { AlertTriangle } from "lucide-react";
import { GuideCard } from "@/components/browse/GuideCard";
import { toBrowseGuide } from "@/lib/guides/mappers";
import type { Guide } from "@/lib/guides/types";

type GuidePreviewProps = {
  guide: Guide;
  creatorDisplayName: string;
  className?: string;
};

/**
 * Shows a creator exactly how their guide will render in the marketplace,
 * reusing the real `GuideCard` component rather than a bespoke preview UI.
 */
export function GuidePreview({
  guide,
  creatorDisplayName,
  className,
}: GuidePreviewProps) {
  const browseGuide = toBrowseGuide(guide, creatorDisplayName);

  return (
    <div className={className}>
      {guide.status !== "published" && (
        <div className="mb-3 flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-800 ring-1 ring-amber-200/60 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {guide.status === "draft"
            ? "This is a draft — only you can see it. Buyers will see this once published."
            : "This guide is archived and is not visible in the marketplace."}
        </div>
      )}
      <GuideCard guide={browseGuide} className="max-w-sm" />
    </div>
  );
}
