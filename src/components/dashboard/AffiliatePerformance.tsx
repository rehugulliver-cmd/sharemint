import { DashboardCard } from "./DashboardCard";
import type { AffiliateMetric } from "./types";

type AffiliatePerformanceProps = {
  metrics: AffiliateMetric[];
};

export function AffiliatePerformance({ metrics }: AffiliatePerformanceProps) {
  return (
    <DashboardCard
      title="Affiliate Performance"
      description="Track your top affiliates and conversion metrics."
      className="mt-8"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              {[
                "Top Affiliates",
                "Commission Paid",
                "Clicks",
                "Conversions",
                "Conv. Rate",
                "Best Guide",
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
            {metrics.map((row) => (
              <tr
                key={row.id}
                className="border-b border-slate-50 dark:border-slate-800/50"
              >
                <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                  {row.name}
                </td>
                <td className="py-3 pr-4 text-slate-900 dark:text-white">
                  ${row.commissionPaid.toLocaleString()}
                </td>
                <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">
                  {row.clicks.toLocaleString()}
                </td>
                <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">
                  {row.conversions}
                </td>
                <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">
                  {row.conversionRate}%
                </td>
                <td className="max-w-[160px] truncate py-3 text-slate-600 dark:text-slate-400">
                  {row.bestGuide}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-xl bg-slate-50 p-6 ring-1 ring-slate-100 dark:bg-slate-800/50 dark:ring-slate-700">
        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Conversion Trend (Placeholder)
        </p>
        <div className="flex h-40 items-end justify-between gap-2">
          {[40, 55, 45, 70, 60, 85, 75, 90, 65, 80, 95, 88].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-md bg-gradient-to-t from-indigo-600 to-indigo-400 opacity-80 transition-all duration-300 hover:opacity-100"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>
    </DashboardCard>
  );
}
