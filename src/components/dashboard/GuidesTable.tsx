"use client";

import { useState } from "react";
import { MoreHorizontal, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { DashboardCard } from "./DashboardCard";
import type { CreatorGuide } from "./types";

type GuidesTableProps = {
  guides: CreatorGuide[];
};

const statusStyles: Record<CreatorGuide["status"], string> = {
  Published:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
  Draft: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
  Archived: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
};

export function GuidesTable({ guides }: GuidesTableProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  return (
    <DashboardCard className="mt-6">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              {[
                "Cover",
                "Title",
                "Category",
                "Price",
                "Sales",
                "Revenue",
                "Rating",
                "Status",
                "Actions",
              ].map((col) => (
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
            {guides.map((guide) => (
              <tr
                key={guide.id}
                className="border-b border-slate-50 transition-colors hover:bg-slate-50/80 dark:border-slate-800/50 dark:hover:bg-slate-800/50"
              >
                <td className="py-4 pr-4">
                  <div
                    className={cn(
                      "h-12 w-16 rounded-lg bg-gradient-to-br",
                      guide.coverGradient,
                    )}
                  />
                </td>
                <td className="max-w-[200px] py-4 pr-4">
                  <p className="truncate font-medium text-slate-900 dark:text-white">
                    {guide.title}
                  </p>
                </td>
                <td className="py-4 pr-4 text-slate-600 dark:text-slate-400">
                  {guide.category}
                </td>
                <td className="py-4 pr-4 font-medium text-slate-900 dark:text-white">
                  ${guide.price}
                </td>
                <td className="py-4 pr-4 text-slate-600 dark:text-slate-400">
                  {guide.sales}
                </td>
                <td className="py-4 pr-4 font-medium text-slate-900 dark:text-white">
                  ${guide.revenue.toLocaleString()}
                </td>
                <td className="py-4 pr-4">
                  <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {guide.rating}
                  </span>
                </td>
                <td className="py-4 pr-4">
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      statusStyles[guide.status],
                    )}
                  >
                    {guide.status}
                  </span>
                </td>
                <td className="relative py-4">
                  <button
                    type="button"
                    aria-label={`Actions for ${guide.title}`}
                    onClick={() =>
                      setOpenMenu(openMenu === guide.id ? null : guide.id)
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                  {openMenu === guide.id && (
                    <div className="absolute right-0 z-10 mt-1 w-40 overflow-hidden rounded-xl bg-white py-1 shadow-xl ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                      {["Edit", "Preview", "Duplicate", "Archive", "Delete"].map(
                        (action) => (
                          <button
                            key={action}
                            type="button"
                            onClick={() => {
                              setOpenMenu(null);
                              window.alert(
                                `${action} — coming soon. This feature is under development.`,
                              );
                            }}
                            className="block w-full px-4 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            {action}
                          </button>
                        ),
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardCard>
  );
}
