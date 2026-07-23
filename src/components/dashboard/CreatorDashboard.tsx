import { Upload } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { DashboardHeader } from "./DashboardHeader";
import { StatsGrid } from "./StatsGrid";
import { GuidesTable } from "./GuidesTable";
import { RecentSales } from "./RecentSales";
import { PendingPayouts } from "./PendingPayouts";
import { NotificationsPanel } from "./NotificationsPanel";
import {
  creatorGuides,
  creatorProfile,
  dashboardNotifications,
  dashboardStats,
  payoutInfo,
  recentSales,
} from "./mockData";

export function CreatorDashboard() {
  return (
    <div className="bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <DashboardHeader profile={creatorProfile} />
        <StatsGrid stats={dashboardStats} />

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              My Guides
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage your published digital products.
            </p>
          </div>
          <Button href="/dashboard/creator/upload" size="lg">
            <Upload className="h-4 w-4" />
            Upload New Guide
          </Button>
        </div>

        <GuidesTable guides={creatorGuides} />

        <div className="mt-8 grid gap-8 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <RecentSales sales={recentSales} />
          </div>
          <div>
            <PendingPayouts payout={payoutInfo} />
            <NotificationsPanel notifications={dashboardNotifications} />
          </div>
        </div>

        <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
          <Link
            href="/dashboard/creator/upload"
            className="font-medium text-indigo-600 hover:text-indigo-500"
          >
            Upload a new guide
          </Link>
        </p>
      </div>
    </div>
  );
}
