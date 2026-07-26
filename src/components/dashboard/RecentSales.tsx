import { Badge, saleStatusBadgeVariant } from "@/components/ui/Badge";
import { DashboardCard } from "./DashboardCard";
import type { RecentSale } from "./types";

type RecentSalesProps = {
  sales: RecentSale[];
};

export function RecentSales({ sales }: RecentSalesProps) {
  return (
    <DashboardCard title="Recent Sales" className="mt-8">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead>
            <tr className="border-b border-border">
              {["Buyer", "Guide", "Date", "Amount", "Affiliate", "Status"].map(
                (col) => (
                  <th
                    key={col}
                    className="pb-3 pr-4 text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    {col}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => (
              <tr
                key={sale.id}
                className="border-b border-slate-50 transition-colors hover:bg-background-secondary"
              >
                <td className="py-3 pr-4 font-medium text-foreground">
                  {sale.buyer}
                </td>
                <td className="max-w-[180px] truncate py-3 pr-4 text-slate-600">
                  {sale.guide}
                </td>
                <td className="py-3 pr-4 text-slate-500">{sale.date}</td>
                <td className="py-3 pr-4 font-medium text-foreground">
                  ${sale.amount}
                </td>
                <td className="py-3 pr-4 text-slate-600">
                  {sale.affiliate ?? "—"}
                </td>
                <td className="py-3">
                  <Badge variant={saleStatusBadgeVariant(sale.status)}>
                    {sale.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardCard>
  );
}
