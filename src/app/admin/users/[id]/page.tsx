import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { getAdminUserDetail } from "@/lib/admin/users";
import { formatCents } from "@/lib/commerce/money";
import {
  suspendCreatorAction,
  unsuspendCreatorAction,
} from "@/app/admin/actions";
import { ADMIN_GUIDES_PATH, ADMIN_ORDERS_PATH } from "@/lib/routes";

type PageProps = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: "Admin User",
  robots: { index: false, follow: false },
};

export default async function AdminUserDetailPage({ params }: PageProps) {
  const { id } = await params;
  const detail = await getAdminUserDetail(id);
  if (!detail) notFound();

  const { profile, guides, orders, earnings } = detail;

  return (
    <main className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          {profile.displayName}
        </h2>
        <p className="mt-1 text-sm text-slate-500">{profile.email ?? "No email"}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardCard title="Account">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Role</dt>
              <dd className="font-medium">{profile.role}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Creator</dt>
              <dd className="font-medium">
                {profile.creatorEnabled
                  ? profile.creatorStatus
                  : "Not enabled"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Affiliate</dt>
              <dd className="font-medium">
                {profile.affiliateEnabled ? "Enabled" : "Not enabled"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Created</dt>
              <dd className="font-medium">
                {profile.createdAt
                  ? new Date(profile.createdAt).toLocaleString()
                  : "—"}
              </dd>
            </div>
          </dl>

          {profile.creatorEnabled || profile.creatorStatus === "suspended" ? (
            <div className="mt-4">
              {profile.creatorStatus === "suspended" ? (
                <form action={unsuspendCreatorAction}>
                  <input type="hidden" name="creatorId" value={profile.id} />
                  <ConfirmSubmitButton
                    confirmMessage="Restore this creator's ability to publish and manage guides?"
                    variant="secondary"
                  >
                    Unsuspend creator
                  </ConfirmSubmitButton>
                </form>
              ) : (
                <form action={suspendCreatorAction}>
                  <input type="hidden" name="creatorId" value={profile.id} />
                  <ConfirmSubmitButton confirmMessage="Suspend this creator? They will not be able to publish or update guides. Existing sales and purchases remain intact.">
                    Suspend creator
                  </ConfirmSubmitButton>
                </form>
              )}
            </div>
          ) : null}
        </DashboardCard>

        <DashboardCard title="Earnings summary">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Creator earnings</dt>
              <dd className="font-medium">
                {formatCents(earnings.creatorEarningsCents, earnings.currency)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Affiliate commissions</dt>
              <dd className="font-medium">
                {formatCents(
                  earnings.affiliateCommissionCents,
                  earnings.currency,
                )}
              </dd>
            </div>
          </dl>
        </DashboardCard>
      </div>

      <DashboardCard title="Guides" description="Up to 50 most recent">
        {guides.length === 0 ? (
          <p className="text-sm text-slate-500">No guides.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {guides.map((g) => (
              <li key={g.id} className="flex justify-between gap-4 py-2">
                <span>
                  {g.title}{" "}
                  <span className="text-slate-400">
                    ({g.status}
                    {g.admin_suspended ? ", suspended" : ""})
                  </span>
                </span>
                <Link
                  href={ADMIN_GUIDES_PATH}
                  className="text-brand-700 hover:underline"
                >
                  Review
                </Link>
              </li>
            ))}
          </ul>
        )}
      </DashboardCard>

      <DashboardCard title="Orders as buyer" description="Up to 25 most recent">
        {orders.length === 0 ? (
          <p className="text-sm text-slate-500">No orders.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {orders.map((o) => (
              <li key={o.id} className="flex justify-between gap-4 py-2">
                <Link
                  href={`${ADMIN_ORDERS_PATH}/${o.id}`}
                  className="font-medium text-brand-700 hover:underline"
                >
                  {o.id.slice(0, 8)}…
                </Link>
                <span className="text-slate-500">
                  {o.status} · {formatCents(o.total_cents, o.currency)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </DashboardCard>
    </main>
  );
}
