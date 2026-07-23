import { Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DashboardCard } from "./DashboardCard";

export function DashboardEmptyState() {
  return (
    <DashboardCard className="mt-8">
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-indigo-50 dark:bg-indigo-950">
          <Upload className="h-10 w-10 text-indigo-400" />
        </div>
        <h3 className="mt-6 text-xl font-bold text-slate-900 dark:text-white">
          Create your first guide.
        </h3>
        <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Start sharing your expertise and earning from digital guides today.
        </p>
        <Button comingSoon size="lg" className="mt-6">
          Upload Guide
        </Button>
      </div>
    </DashboardCard>
  );
}
