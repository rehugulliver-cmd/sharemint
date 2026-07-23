import { cn } from "@/lib/utils";

type DashboardCardProps = {
  children: React.ReactNode;
  className?: string;
  title?: string;
  description?: string;
  action?: React.ReactNode;
};

export function DashboardCard({
  children,
  className,
  title,
  description,
  action,
}: DashboardCardProps) {
  return (
    <section
      className={cn(
        "rounded-2xl bg-white p-5 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 dark:bg-slate-900 dark:shadow-none dark:ring-slate-800 sm:p-6",
        className,
      )}
    >
      {(title || action) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && (
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {description}
              </p>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
