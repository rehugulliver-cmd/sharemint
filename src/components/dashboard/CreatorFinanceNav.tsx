"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Wallet, Banknote } from "lucide-react";
import {
  CREATOR_DASHBOARD_PATH,
  CREATOR_EARNINGS_PATH,
  CREATOR_PAYOUTS_PATH,
} from "@/lib/routes";
import { cn } from "@/lib/utils";

const items = [
  { href: CREATOR_DASHBOARD_PATH, label: "My Guides", icon: BookOpen, exact: true },
  { href: CREATOR_EARNINGS_PATH, label: "Earnings", icon: Wallet, exact: false },
  { href: CREATOR_PAYOUTS_PATH, label: "Payouts", icon: Banknote, exact: false },
] as const;

export function CreatorFinanceNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Creator finance" className="mb-6">
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900",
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
