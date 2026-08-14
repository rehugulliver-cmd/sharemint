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
  milestone: { icon: Award, color: "bg-amber-100 text-amber-700" },
  info: { icon: UserPlus, color: "bg-brand-100 text-brand-700" },
  payment: { icon: DollarSign, color: "bg-brand-100 text-brand-700" },
  success: { icon: CheckCircle, color: "bg-brand-100 text-brand-700" },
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
              className="flex items-start gap-3 rounded-xl bg-brand-50/50 p-4 ring-1 ring-brand-100/80 transition-all hover:bg-white hover:shadow-sm"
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
                <p className="text-sm font-medium text-slate-900">
                  {notification.message}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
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
