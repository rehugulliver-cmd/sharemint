import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StatCardData } from "./types";

type StatsGridProps = {
  stats: StatCardData[];
};

export function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.id}
          className="rounded-2xl bg-white p-5 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:bg-slate-900 dark:ring-slate-800 dark:hover:shadow-none"
        >
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {stat.label}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {stat.value}
          </p>
          <div
            className={cn(
              "mt-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
              stat.direction === "up"
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                : "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-400",
            )}
          >
            {stat.direction === "up" ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {stat.direction === "up" ? "▲" : "▼"} {stat.trend}
          </div>
        </div>
      ))}
    </div>
  );
}
