"use client";

import {
  LayoutDashboard,
  BookOpen,
  ShoppingBag,
  Users,
  Wallet,
  BarChart3,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { sidebarNav } from "./mockData";

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  BookOpen,
  ShoppingBag,
  Users,
  Wallet,
  BarChart3,
};

export function DashboardSidebar() {
  return (
    <>
      <aside className="hidden w-56 shrink-0 lg:block xl:w-64">
        <div className="sticky top-24 space-y-1 rounded-2xl bg-white p-3 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
          {sidebarNav.map((item, index) => {
            const Icon = iconMap[item.icon];
            const isActive = index === 0;

            return (
              <button
                key={item.id}
                type="button"
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </div>
      </aside>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1 lg:hidden">
        {sidebarNav.map((item, index) => {
          const Icon = iconMap[item.icon];
          const isActive = index === 0;

          return (
            <button
              key={item.id}
              type="button"
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all",
                isActive
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:ring-slate-800",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>
    </>
  );
}
