"use client";

import Link from "next/link";
import { Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { DASHBOARD_SETTINGS_PATH } from "@/lib/routes";
import type { CreatorProfile } from "./types";

type DashboardHeaderProps = {
  profile: CreatorProfile;
  subtitle?: string;
};

export function DashboardHeader({
  profile,
  subtitle = "Manage your ShareMint account.",
}: DashboardHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Welcome back, {profile.name}
        </h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href={DASHBOARD_SETTINGS_PATH}
          aria-label="Account settings"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-600 shadow-sm ring-1 ring-slate-200 transition-all hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-400 dark:ring-slate-800 dark:hover:bg-slate-800"
        >
          <Settings className="h-5 w-5" />
        </Link>
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white shadow-md",
            profile.avatarColor,
          )}
          aria-hidden="true"
        >
          {profile.initials}
        </div>
      </div>
    </div>
  );
}
