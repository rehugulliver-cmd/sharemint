"use client";

import {
  Upload,
  Store,
  Share2,
  LineChart,
  Banknote,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DashboardCard } from "./DashboardCard";
import { quickActions } from "./mockData";

const iconMap: Record<string, LucideIcon> = {
  Upload,
  Store,
  Share2,
  LineChart,
  Banknote,
};

export function QuickActions() {
  return (
    <DashboardCard title="Quick Actions" className="mt-8">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {quickActions.map((action) => {
          const Icon = iconMap[action.icon];
          return (
            <Button
              key={action.id}
              variant="secondary"
              comingSoon
              className="h-auto flex-col gap-2 py-4 dark:bg-slate-800 dark:ring-slate-700"
            >
              <Icon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <span className="text-center text-sm">{action.label}</span>
            </Button>
          );
        })}
      </div>
    </DashboardCard>
  );
}
