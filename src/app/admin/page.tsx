import type { Metadata } from "next";
import Link from "next/link";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { getAdminOverviewMetrics } from "@/lib/admin/overview";
import { formatCents } from "@/lib/commerce/money";
import {
  ADMIN_AFFILIATES_PATH,
  ADMIN_CREATORS_PATH,
  ADMIN_FINANCIALS_PATH,
  ADMIN_GUIDES_PATH,
  ADMIN_ORDERS_PATH,
  ADMIN_REPORTS_PATH,
  ADMIN_USERS_PATH,
} from "@/lib/routes";

export const metadata: Metadata = {
  title: "Admin Overview",
  robots: { index: false, follow: false },
};

export default async function AdminOverviewPage() {
  const metrics = await getAdminOverviewMetrics();

  const cards = [
    { label: "Total users", value: String(metrics.totalUsers), href: ADMIN_USERS_PATH },
    {
      label: "Active creators",
      value: String(metrics.activeCreators),
      href: ADMIN_CREATORS_PATH,
    },
    {
      label: "Published guides",
      value: String(metrics.publishedGuides),
      href: ADMIN_GUIDES_PATH,
    },
    {
      label: "Total orders",
      value: String(metrics.totalOrders),
      href: ADMIN_ORDERS_PATH,
    },
    {
      label: "Gross sales",
      value: formatCents(metrics.grossSalesCents, metrics.currency),
      href: ADMIN_FINANCIALS_PATH,
    },
    {
      label: "Platform revenue",
      value: formatCents(metrics.platformFeesCents, metrics.currency),
      href: ADMIN_FINANCIALS_PATH,
    },
    {
      label: "Affiliate commissions",
      value: formatCents(metrics.affiliateCommissionsCents, metrics.currency),
      href: ADMIN_AFFILIATES_PATH,
    },
    {
      label: "Creator earnings",
      value: formatCents(metrics.creatorEarningsCents, metrics.currency),
      href: ADMIN_FINANCIALS_PATH,
    },
    {
      label: "Open reports",
      value: String(metrics.openReports),
      href: ADMIN_REPORTS_PATH,
    },
  ];

  return (
    <main className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Overview
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Operational metrics from authoritative database records.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="block">
            <DashboardCard>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {card.label}
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{card.value}</p>
            </DashboardCard>
          </Link>
        ))}
      </div>
    </main>
  );
}
