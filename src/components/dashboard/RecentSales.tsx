import { cn } from "@/lib/utils";
import { DashboardCard } from "./DashboardCard";
import type { RecentSale } from "./types";

type RecentSalesProps = {
  sales: RecentSale[];
};

const statusStyles: Record<RecentSale["status"], string> = {
  Completed:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
  Pending:
    "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
  Refunded: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
};

export function RecentSales({ sales }: RecentSalesProps) {
  return (
    <DashboardCard title="Recent Sales" className="mt-8">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              {["Buyer", "Guide", "Date", "Amount", "Affiliate", "Status"].map(
                (col) => (
                  <th
                    key={col}
                    className="pb-3 pr-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                  >
                    {col}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => (
              <tr
                key={sale.id}
                className="border-b border-slate-50 dark:border-slate-800/50"
              >
                <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                  {sale.buyer}
                </td>
                <td className="max-w-[180px] truncate py-3 pr-4 text-slate-600 dark:text-slate-400">
                  {sale.guide}
                </td>
                <td className="py-3 pr-4 text-slate-500 dark:text-slate-400">
                  {sale.date}
                </td>
                <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                  ${sale.amount}
                </td>
                <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">
                  {sale.affiliate ?? "—"}
                </td>
                <td className="py-3">
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      statusStyles[sale.status],
                    )}
                  >
                    {sale.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardCard>
  );
}
