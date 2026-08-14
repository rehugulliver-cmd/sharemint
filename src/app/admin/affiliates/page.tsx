import type { Metadata } from "next";
import Link from "next/link";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { listAdminAffiliates } from "@/lib/admin/affiliates";
import { parsePage } from "@/lib/admin/constants";
import { formatCents } from "@/lib/commerce/money";
import { ADMIN_USERS_PATH } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Admin Affiliates",
  robots: { index: false, follow: false },
};

type PageProps = { searchParams: Promise<{ page?: string }> };

export default async function AdminAffiliatesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const result = await listAdminAffiliates({ page: parsePage(params.page) });

  return (
    <main className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Affiliates
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Aggregated affiliate activity. No customer PII or browsing detail.
        </p>
      </div>

      <DashboardCard>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-2 py-2">Affiliate</th>
                <th className="px-2 py-2">Status</th>
                <th className="px-2 py-2">Links</th>
                <th className="px-2 py-2">Conversions</th>
                <th className="px-2 py-2">Commission</th>
              </tr>
            </thead>
            <tbody>
              {result.affiliates.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-2 py-8 text-center text-slate-500">
                    No affiliates yet.
                  </td>
                </tr>
              ) : (
                result.affiliates.map((aff) => (
                  <tr key={aff.id} className="border-b border-slate-50">
                    <td className="px-2 py-3">
                      <Link
                        href={`${ADMIN_USERS_PATH}/${aff.id}`}
                        className="font-medium text-brand-700 hover:underline"
                      >
                        {aff.displayName}
                      </Link>
                    </td>
                    <td className="px-2 py-3">
                      {aff.affiliateEnabled ? "Active" : "Inactive"}
                    </td>
                    <td className="px-2 py-3">{aff.links}</td>
                    <td className="px-2 py-3">{aff.conversions}</td>
                    <td className="px-2 py-3">
                      {formatCents(aff.commissionCents, aff.currency)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Page {result.page} of {result.totalPages} · {result.total} affiliates
        </p>
      </DashboardCard>
    </main>
  );
}
