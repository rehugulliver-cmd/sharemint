import type { Metadata } from "next";
import Link from "next/link";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { listAdminOrders } from "@/lib/admin/orders";
import { parsePage } from "@/lib/admin/constants";
import { formatCents } from "@/lib/commerce/money";
import { ADMIN_ORDERS_PATH } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Admin Orders",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ page?: string; status?: string }>;
};

export default async function AdminOrdersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const result = await listAdminOrders({
    page: parsePage(params.page),
    status: params.status,
  });

  return (
    <main className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Orders
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Transaction list with limited buyer references.
        </p>
      </div>

      <form method="get" className="flex flex-wrap gap-2">
        <select
          name="status"
          defaultValue={params.status ?? ""}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
        <button
          type="submit"
          className="h-10 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white"
        >
          Filter
        </button>
      </form>

      <DashboardCard>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-2 py-2">Order</th>
                <th className="px-2 py-2">Date</th>
                <th className="px-2 py-2">Status</th>
                <th className="px-2 py-2">Amount</th>
                <th className="px-2 py-2">Buyer</th>
                <th className="px-2 py-2">Guides</th>
              </tr>
            </thead>
            <tbody>
              {result.orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-2 py-8 text-center text-slate-500">
                    No orders found.
                  </td>
                </tr>
              ) : (
                result.orders.map((order) => (
                  <tr key={order.id} className="border-b border-slate-50">
                    <td className="px-2 py-3">
                      <Link
                        href={`${ADMIN_ORDERS_PATH}/${order.id}`}
                        className="font-medium text-brand-700 hover:underline"
                      >
                        {order.id.slice(0, 8)}…
                      </Link>
                    </td>
                    <td className="px-2 py-3 text-slate-500">
                      {new Date(order.createdAt).toLocaleString()}
                    </td>
                    <td className="px-2 py-3">{order.status}</td>
                    <td className="px-2 py-3">
                      {formatCents(order.totalCents, order.currency)}
                    </td>
                    <td className="px-2 py-3">{order.buyerLabel}</td>
                    <td className="px-2 py-3">
                      {order.guideTitles.join(", ") || "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Page {result.page} of {result.totalPages} · {result.total} orders
        </p>
      </DashboardCard>
    </main>
  );
}
