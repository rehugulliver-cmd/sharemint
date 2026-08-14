"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Flag,
  LayoutDashboard,
  LineChart,
  Package,
  Share2,
  ShoppingCart,
  Sparkles,
  Users,
} from "lucide-react";
import {
  ADMIN_AFFILIATES_PATH,
  ADMIN_CREATORS_PATH,
  ADMIN_FINANCIALS_PATH,
  ADMIN_GUIDES_PATH,
  ADMIN_ORDERS_PATH,
  ADMIN_PATH,
  ADMIN_REPORTS_PATH,
  ADMIN_USERS_PATH,
} from "@/lib/routes";
import { cn } from "@/lib/utils";

const ITEMS: Array<{
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}> = [
  { label: "Overview", href: ADMIN_PATH, icon: LayoutDashboard, exact: true },
  { label: "Users", href: ADMIN_USERS_PATH, icon: Users },
  { label: "Creators", href: ADMIN_CREATORS_PATH, icon: Sparkles },
  { label: "Affiliates", href: ADMIN_AFFILIATES_PATH, icon: Share2 },
  { label: "Guides", href: ADMIN_GUIDES_PATH, icon: Package },
  { label: "Orders", href: ADMIN_ORDERS_PATH, icon: ShoppingCart },
  { label: "Financial Activity", href: ADMIN_FINANCIALS_PATH, icon: LineChart },
  { label: "Reports", href: ADMIN_REPORTS_PATH, icon: Flag },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin"
      className="flex flex-wrap gap-1 rounded-xl bg-slate-900 p-1.5 text-sm"
    >
      {ITEMS.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium transition",
              active
                ? "bg-white text-slate-900"
                : "text-slate-300 hover:bg-slate-800 hover:text-white",
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
