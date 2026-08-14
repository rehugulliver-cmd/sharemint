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
          className="sm-card p-5 hover:-translate-y-0.5"
        >
          <p className="text-sm font-medium text-slate-500">{stat.label}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stat.value}</p>
          <div
            className={cn(
              "mt-3 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
              stat.direction === "up"
                ? "bg-brand-50 text-brand-700"
                : "bg-amber-50 text-amber-700",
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
