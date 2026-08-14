import { Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DashboardCard } from "./DashboardCard";
import { CREATOR_UPLOAD_PATH } from "@/lib/routes";

type DashboardEmptyStateProps = {
  title?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
};

export function DashboardEmptyState({
  title = "Create your first guide",
  description = "Start sharing your expertise and earning from digital guides today.",
  actionLabel = "Create Your First Guide",
  actionHref = CREATOR_UPLOAD_PATH,
  className,
}: DashboardEmptyStateProps) {
  return (
    <DashboardCard className={className}>
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="relative">
          <div className="absolute -inset-4 rounded-full bg-brand-100/60 blur-xl" />
          <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-50 to-brand-100 ring-1 ring-brand-200/50">
            <Upload className="h-10 w-10 text-brand-600" />
          </div>
        </div>
        <h3 className="mt-6 text-xl font-bold text-slate-900">{title}</h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
          {description}
        </p>
        <Button href={actionHref} size="lg" className="mt-6">
          {actionLabel}
        </Button>
      </div>
    </DashboardCard>
  );
}
