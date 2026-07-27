import { Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DashboardCard } from "./DashboardCard";

export function DashboardEmptyState() {
  return (
    <DashboardCard className="mt-8">
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-brand-50">
          <Upload className="h-10 w-10 text-brand-400" />
        </div>
        <h3 className="mt-6 text-xl font-bold text-foreground">
          Create your first product
        </h3>
        <p className="mt-2 max-w-sm text-sm text-slate-500">
          Upload a digital guide, toolkit, or course and start selling on
          ShareMint.
        </p>
        <Button href="/dashboard/creator/upload" size="lg" className="mt-6">
          Create New Product
        </Button>
      </div>
    </DashboardCard>
  );
}
