"use client";

import { Bell, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CreatorProfile } from "./types";

type DashboardHeaderProps = {
  profile: CreatorProfile;
};

export function DashboardHeader({ profile }: DashboardHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Welcome back, {profile.name}
        </h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Manage your digital products and earnings.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Notifications"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-600 shadow-sm ring-1 ring-slate-200 transition-all hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-400 dark:ring-slate-800 dark:hover:bg-slate-800"
        >
          <Bell className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Settings"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-600 shadow-sm ring-1 ring-slate-200 transition-all hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-400 dark:ring-slate-800 dark:hover:bg-slate-800"
        >
          <Settings className="h-5 w-5" />
        </button>
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white shadow-md",
            profile.avatarColor,
          )}
        >
          {profile.initials}
        </div>
      </div>
    </div>
  );
}
