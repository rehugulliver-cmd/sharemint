import { DashboardCard } from "./DashboardCard";

export function GuideManagementTableSkeleton() {
  return (
    <DashboardCard>
      <div className="animate-pulse space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="h-12 w-16 shrink-0 rounded-lg bg-slate-100 dark:bg-slate-800" />
            <div className="h-4 flex-1 rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-4 w-20 rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-4 w-16 rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-8 w-24 rounded bg-slate-100 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </DashboardCard>
  );
}
