import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { getAdminOrderDetail } from "@/lib/admin/orders";
import { formatCents } from "@/lib/commerce/money";

export const metadata: Metadata = {
  title: "Admin Order",
  robots: { index: false, follow: false },
};

type PageProps = { params: Promise<{ id: string }> };

export default async function AdminOrderDetailPage({ params }: PageProps) {
  const { id } = await params;
  const detail = await getAdminOrderDetail(id);
  if (!detail) notFound();

  const { order, items, ledger, buyerLabel } = detail;

  return (
    <main className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Order {order.id.slice(0, 8)}…
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {order.status} · {new Date(order.created_at).toLocaleString()}
        </p>
      </div>

      <DashboardCard title="Order totals">
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Buyer</dt>
            <dd>{buyerLabel}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Gross</dt>
            <dd>{formatCents(order.subtotal_cents, order.currency)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Platform fee</dt>
            <dd>{formatCents(order.platform_fee_cents, order.currency)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Affiliate commission</dt>
            <dd>
              {formatCents(order.affiliate_commission_cents, order.currency)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Creator amount</dt>
            <dd>{formatCents(order.creator_amount_cents, order.currency)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Affiliate code</dt>
            <dd>{order.affiliate_code ?? "—"}</dd>
          </div>
        </dl>
        <p className="mt-4 text-xs text-slate-400">
          Financial amounts are read-only. Corrections require ledger reversals,
          not edits.
        </p>
      </DashboardCard>

      <DashboardCard title="Order items">
        <ul className="divide-y divide-slate-100 text-sm">
          {items.map((item) => {
            const guideRaw = item.guide as
              | { title: string; slug: string | null }
              | { title: string; slug: string | null }[]
              | null;
            const guide = Array.isArray(guideRaw) ? guideRaw[0] : guideRaw;
            return (
              <li key={item.id} className="space-y-1 py-3">
                <p className="font-medium">{guide?.title ?? item.guide_id}</p>
                <p className="text-slate-500">
                  {formatCents(item.unit_price_cents, item.currency)} · qty{" "}
                  {item.quantity}
                </p>
                <p className="text-xs text-slate-400">
                  Creator {item.creator_id.slice(0, 8)}…
                  {item.affiliate_id
                    ? ` · Affiliate ${item.affiliate_id.slice(0, 8)}… (${item.affiliate_commission_bps} bps → ${formatCents(item.affiliate_commission_cents, item.currency)})`
                    : " · No affiliate"}
                </p>
              </li>
            );
          })}
        </ul>
      </DashboardCard>

      <DashboardCard title="Financial ledger">
        {ledger.length === 0 ? (
          <p className="text-sm text-slate-500">No ledger entries yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {ledger.map((entry) => (
              <li key={entry.id} className="py-3">
                <p className="font-medium">
                  {entry.entry_type} · {entry.status}
                </p>
                <p className="text-slate-500">
                  Gross {formatCents(entry.gross_amount_cents, entry.currency)} ·
                  Platform{" "}
                  {formatCents(entry.platform_fee_cents, entry.currency)} ·
                  Affiliate{" "}
                  {formatCents(
                    entry.affiliate_commission_cents,
                    entry.currency,
                  )}{" "}
                  · Creator{" "}
                  {formatCents(entry.creator_amount_cents, entry.currency)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </DashboardCard>
    </main>
  );
}
