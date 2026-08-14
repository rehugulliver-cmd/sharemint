import type { Metadata } from "next";
import Link from "next/link";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { listAdminCreators } from "@/lib/admin/creators";
import { parsePage } from "@/lib/admin/constants";
import { formatCents } from "@/lib/commerce/money";
import {
  suspendCreatorAction,
  unsuspendCreatorAction,
} from "@/app/admin/actions";
import { ADMIN_USERS_PATH } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Admin Creators",
  robots: { index: false, follow: false },
};

type PageProps = { searchParams: Promise<{ page?: string }> };

export default async function AdminCreatorsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const result = await listAdminCreators({ page: parsePage(params.page) });

  return (
    <main className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Creators
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Review creator capability. Suspension does not delete sales history.
        </p>
      </div>

      <DashboardCard>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-2 py-2">Creator</th>
                <th className="px-2 py-2">Status</th>
                <th className="px-2 py-2">Published</th>
                <th className="px-2 py-2">Sales</th>
                <th className="px-2 py-2">Earnings</th>
                <th className="px-2 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {result.creators.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-2 py-8 text-center text-slate-500">
                    No creators yet.
                  </td>
                </tr>
              ) : (
                result.creators.map((creator) => (
                  <tr key={creator.id} className="border-b border-slate-50">
                    <td className="px-2 py-3">
                      <Link
                        href={`${ADMIN_USERS_PATH}/${creator.id}`}
                        className="font-medium text-brand-700 hover:underline"
                      >
                        {creator.displayName}
                      </Link>
                      <p className="text-xs text-slate-400">{creator.email}</p>
                    </td>
                    <td className="px-2 py-3">{creator.creatorStatus}</td>
                    <td className="px-2 py-3">{creator.publishedGuides}</td>
                    <td className="px-2 py-3">
                      {formatCents(creator.salesCents, creator.currency)}
                    </td>
                    <td className="px-2 py-3">
                      {formatCents(creator.earningsCents, creator.currency)}
                    </td>
                    <td className="px-2 py-3">
                      {creator.creatorStatus === "suspended" ? (
                        <form action={unsuspendCreatorAction}>
                          <input type="hidden" name="creatorId" value={creator.id} />
                          <ConfirmSubmitButton
                            confirmMessage="Unsuspend this creator?"
                            variant="secondary"
                          >
                            Unsuspend
                          </ConfirmSubmitButton>
                        </form>
                      ) : (
                        <form action={suspendCreatorAction}>
                          <input type="hidden" name="creatorId" value={creator.id} />
                          <ConfirmSubmitButton confirmMessage="Suspend this creator? They cannot publish or update guides. Financial history stays intact.">
                            Suspend
                          </ConfirmSubmitButton>
                        </form>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Page {result.page} of {result.totalPages} · {result.total} creators
        </p>
      </DashboardCard>
    </main>
  );
}
