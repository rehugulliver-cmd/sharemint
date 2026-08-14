import Link from "next/link";
import { Eye, Pencil } from "lucide-react";
import { DashboardCard } from "./DashboardCard";
import { GuideStatusBadge } from "./GuideStatusBadge";
import { GuideStatusActions } from "./GuideStatusActions";
import { formatGuideDate, formatGuidePrice } from "@/lib/guides/format";
import { getGuideThumbnailPublicUrl } from "@/lib/storage/service";
import type { GuideListItem } from "@/lib/guides/types";

type GuideManagementTableProps = {
  guides: GuideListItem[];
  className?: string;
};

const COLUMNS = [
  "Guide",
  "Category",
  "Price",
  "Status",
  "Created",
  "Updated",
  "Actions",
];

export function GuideManagementTable({
  guides,
  className,
}: GuideManagementTableProps) {
  return (
    <DashboardCard className={className}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              {COLUMNS.map((col) => (
                <th
                  key={col}
                  className="pb-3 pr-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {guides.map((guide) => {
              const thumbnailUrl = getGuideThumbnailPublicUrl(guide.thumbnail_path);
              return (
              <tr
                key={guide.id}
                className="border-b border-slate-50 transition-colors hover:bg-slate-50/80 dark:border-slate-800/50 dark:hover:bg-slate-800/50"
              >
                <td className="py-4 pr-4">
                  <div className="flex items-center gap-3">
                    {thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumbnailUrl}
                        alt=""
                        className="h-12 w-16 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-medium text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                        No image
                      </div>
                    )}
                    <p className="max-w-[220px] truncate font-medium text-slate-900 dark:text-white">
                      {guide.title}
                    </p>
                  </div>
                </td>
                <td className="py-4 pr-4 text-slate-600 dark:text-slate-400">
                  {guide.category ?? "—"}
                </td>
                <td className="py-4 pr-4 font-medium text-slate-900 dark:text-white">
                  {formatGuidePrice(guide.price, guide.currency)}
                </td>
                <td className="py-4 pr-4">
                  <div className="space-y-1">
                    <GuideStatusBadge status={guide.status} />
                    {guide.status === "draft" && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Draft — Not visible in marketplace
                      </p>
                    )}
                    {guide.status === "published" && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Published — Visible in marketplace
                      </p>
                    )}
                  </div>
                </td>
                <td className="py-4 pr-4 text-slate-600 dark:text-slate-400">
                  {formatGuideDate(guide.created_at)}
                </td>
                <td className="py-4 pr-4 text-slate-600 dark:text-slate-400">
                  {formatGuideDate(guide.updated_at)}
                </td>
                <td className="py-4 pr-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {guide.status !== "archived" && (
                      <Link
                        href={`/dashboard/creator/guides/${guide.id}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50 dark:hover:bg-brand-950"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Manage
                      </Link>
                    )}
                    <Link
                      href={`/dashboard/creator/guides/${guide.id}/preview`}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </Link>
                    <GuideStatusActions
                      guideId={guide.id}
                      status={guide.status}
                      variant="compact"
                    />
                  </div>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </DashboardCard>
  );
}
