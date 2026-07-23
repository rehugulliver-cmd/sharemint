import {
  Award,
  Bell,
  CheckCircle,
  DollarSign,
  UserPlus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DashboardCard } from "./DashboardCard";
import type { Notification } from "./types";

type NotificationsPanelProps = {
  notifications: Notification[];
};

const typeConfig: Record<
  Notification["type"],
  { icon: typeof Bell; color: string }
> = {
  milestone: { icon: Award, color: "bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400" },
  info: { icon: UserPlus, color: "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400" },
  payment: { icon: DollarSign, color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400" },
  success: { icon: CheckCircle, color: "bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400" },
};

export function NotificationsPanel({ notifications }: NotificationsPanelProps) {
  return (
    <DashboardCard title="Notifications" className="mt-8">
      <ul className="space-y-3">
        {notifications.map((notification) => {
          const config = typeConfig[notification.type];
          const Icon = config.icon;

          return (
            <li
              key={notification.id}
              className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100 transition-all hover:bg-white dark:bg-slate-800/50 dark:ring-slate-700 dark:hover:bg-slate-800"
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                  config.color,
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {notification.message}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {notification.time}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </DashboardCard>
  );
}
