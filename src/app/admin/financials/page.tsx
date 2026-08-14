import type { Metadata } from "next";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { getAdminFinancialSummary } from "@/lib/admin/financials";
import { formatCents } from "@/lib/commerce/money";

export const metadata: Metadata = {
  title: "Admin Financials",
  robots: { index: false, follow: false },
};

export default async function AdminFinancialsPage() {
  const summary = await getAdminFinancialSummary();

  const cards = [
    { label: "Gross sales", value: formatCents(summary.grossSalesCents, summary.currency) },
    {
      label: "Platform fees",
      value: formatCents(summary.platformFeesCents, summary.currency),
    },
    {
      label: "Creator earnings",
      value: formatCents(summary.creatorEarningsCents, summary.currency),
    },
    {
      label: "Affiliate commissions",
      value: formatCents(summary.affiliateCommissionsCents, summary.currency),
    },
    {
      label: "Pending creator amounts",
      value: formatCents(summary.pendingCents, summary.currency),
    },
    {
      label: "Available creator amounts",
      value: formatCents(summary.availableCents, summary.currency),
    },
    {
      label: "Paid creator amounts",
      value: formatCents(summary.paidCents, summary.currency),
    },
  ];

  return (
    <main className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Financial activity
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Ledger is authoritative and immutable from this UI. No edit/delete
          controls.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <DashboardCard key={card.label}>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {card.label}
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{card.value}</p>
          </DashboardCard>
        ))}
      </div>

      <DashboardCard title="Recent ledger entries">
        {summary.recent.length === 0 ? (
          <p className="text-sm text-slate-500">No ledger activity yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-slate-100 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-2 py-2">When</th>
                  <th className="px-2 py-2">Type</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="px-2 py-2">Gross</th>
                  <th className="px-2 py-2">Platform</th>
                  <th className="px-2 py-2">Affiliate</th>
                  <th className="px-2 py-2">Creator</th>
                </tr>
              </thead>
              <tbody>
                {summary.recent.map((row) => (
                  <tr key={row.id} className="border-b border-slate-50">
                    <td className="px-2 py-2 text-slate-500">
                      {new Date(row.createdAt).toLocaleString()}
                    </td>
                    <td className="px-2 py-2">{row.entryType}</td>
                    <td className="px-2 py-2">{row.status}</td>
                    <td className="px-2 py-2">
                      {formatCents(row.grossAmountCents, row.currency)}
                    </td>
                    <td className="px-2 py-2">
                      {formatCents(row.platformFeeCents, row.currency)}
                    </td>
                    <td className="px-2 py-2">
                      {formatCents(row.affiliateCommissionCents, row.currency)}
                    </td>
                    <td className="px-2 py-2">
                      {formatCents(row.creatorAmountCents, row.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DashboardCard>
    </main>
  );
}
