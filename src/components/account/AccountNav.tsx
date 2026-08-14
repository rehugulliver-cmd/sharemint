"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  LayoutDashboard,
  Settings,
  Share2,
  ShoppingBag,
  Sparkles,
  Store,
} from "lucide-react";
import {
  CREATOR_DASHBOARD_PATH,
  CREATOR_ONBOARDING_PATH,
  DASHBOARD_AFFILIATE_PATH,
  DASHBOARD_AFFILIATE_ONBOARDING_PATH,
  DASHBOARD_PATH,
  DASHBOARD_PURCHASES_PATH,
  DASHBOARD_SAVED_PATH,
  DASHBOARD_SETTINGS_PATH,
} from "@/lib/routes";
import { cn } from "@/lib/utils";

type AccountNavProps = {
  creatorEnabled: boolean;
  affiliateEnabled: boolean;
};

type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  match?: (pathname: string) => boolean;
};

export function AccountNav({ creatorEnabled, affiliateEnabled }: AccountNavProps) {
  const pathname = usePathname();

  const items: NavItem[] = [
    {
      label: "My Dashboard",
      href: DASHBOARD_PATH,
      icon: LayoutDashboard,
      match: (path) => path === DASHBOARD_PATH,
    },
    {
      label: "Browse Guides",
      href: "/browse",
      icon: Store,
    },
    {
      label: "My Purchases",
      href: DASHBOARD_PURCHASES_PATH,
      icon: ShoppingBag,
    },
    {
      label: "Saved Guides",
      href: DASHBOARD_SAVED_PATH,
      icon: Bookmark,
    },
    {
      label: creatorEnabled ? "My Guides" : "Become a Creator",
      href: creatorEnabled ? CREATOR_DASHBOARD_PATH : CREATOR_ONBOARDING_PATH,
      icon: Sparkles,
      match: (path) =>
        path.startsWith(CREATOR_DASHBOARD_PATH) || path === CREATOR_ONBOARDING_PATH,
    },
    {
      label: "My Affiliate Centre",
      href: affiliateEnabled
        ? DASHBOARD_AFFILIATE_PATH
        : DASHBOARD_AFFILIATE_ONBOARDING_PATH,
      icon: Share2,
      match: (path) =>
        path.startsWith(DASHBOARD_AFFILIATE_PATH) ||
        path === DASHBOARD_AFFILIATE_ONBOARDING_PATH,
    },
    {
      label: "My Account",
      href: DASHBOARD_SETTINGS_PATH,
      icon: Settings,
    },
  ];

  return (
    <nav aria-label="Account" className="mb-8">
      <ul className="flex gap-1 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.match
            ? item.match(pathname)
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2",
                  active
                    ? "bg-brand-600 text-white shadow-sm"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
