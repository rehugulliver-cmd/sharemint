import { getInitials } from "@/lib/utils";
import { formatGuidePrice } from "@/lib/guides/format";
import { getGuideThumbnailPublicUrl } from "@/lib/storage/service";
import type { Guide } from "@/lib/guides/types";

type GuideDetailsProps = {
  guide: Guide;
  creatorDisplayName: string;
  className?: string;
};

/**
 * Full-detail read-out of a guide record — thumbnail, creator, description,
 * category, and price — used alongside the marketplace-style `GuideCard` on
 * the creator preview page. This is intentionally separate from `GuideCard`
 * (which is optimised for a compact browse-grid tile) since a real guide
 * detail page will eventually need this fuller layout too.
 */
export function GuideDetails({ guide, creatorDisplayName, className }: GuideDetailsProps) {
  const thumbnailUrl = getGuideThumbnailPublicUrl(guide.thumbnail_path);

  return (
    <div className={className}>
      {thumbnailUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={thumbnailUrl}
          alt=""
          className="aspect-[16/10] w-full rounded-xl object-cover ring-1 ring-slate-100 dark:ring-slate-800"
        />
      ) : (
        <div className="flex aspect-[16/10] w-full items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-400 ring-1 ring-slate-100 dark:bg-slate-800 dark:text-slate-500 dark:ring-slate-800">
          No thumbnail uploaded
        </div>
      )}

      <span className="mt-4 inline-flex w-fit rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        {guide.category ?? "Uncategorised"}
      </span>

      <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{guide.title}</h1>

      <div className="mt-3 flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
          {getInitials(creatorDisplayName)}
        </div>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {creatorDisplayName}
        </p>
      </div>

      <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        {guide.description?.trim() || "No description yet."}
      </p>

      <p className="mt-6 text-2xl font-bold text-slate-900 dark:text-white">
        {formatGuidePrice(guide.price, guide.currency)}
      </p>
    </div>
  );
}
