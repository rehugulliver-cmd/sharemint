import type { Metadata } from "next";
import Link from "next/link";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { listAdminUsers } from "@/lib/admin/users";
import { parsePage } from "@/lib/admin/constants";
import { ADMIN_USERS_PATH } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Admin Users",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ q?: string; page?: string }>;
};

export default async function AdminUsersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = parsePage(params.page);
  const search = params.q?.trim() ?? "";
  const result = await listAdminUsers({ search, page });

  return (
    <main className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Users</h2>
        <p className="mt-1 text-sm text-slate-500">
          Search accounts. Passwords and auth secrets are never shown.
        </p>
      </div>

      <form className="flex flex-wrap gap-2" method="get">
        <input
          type="search"
          name="q"
          defaultValue={search}
          placeholder="Search email, name, username"
          className="h-10 min-w-[16rem] flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm"
        />
        <button
          type="submit"
          className="h-10 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white"
        >
          Search
        </button>
      </form>

      <DashboardCard>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-2 py-2">Display name</th>
                <th className="px-2 py-2">Email</th>
                <th className="px-2 py-2">Creator</th>
                <th className="px-2 py-2">Affiliate</th>
                <th className="px-2 py-2">Created</th>
              </tr>
            </thead>
            <tbody>
              {result.users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-2 py-8 text-center text-slate-500">
                    No users found.
                  </td>
                </tr>
              ) : (
                result.users.map((user) => (
                  <tr key={user.id} className="border-b border-slate-50">
                    <td className="px-2 py-3">
                      <Link
                        href={`${ADMIN_USERS_PATH}/${user.id}`}
                        className="font-medium text-brand-700 hover:underline"
                      >
                        {user.displayName}
                      </Link>
                    </td>
                    <td className="px-2 py-3 text-slate-600">{user.email ?? "—"}</td>
                    <td className="px-2 py-3">
                      {user.creatorEnabled
                        ? user.creatorStatus === "suspended"
                          ? "Suspended"
                          : "Yes"
                        : "No"}
                    </td>
                    <td className="px-2 py-3">
                      {user.affiliateEnabled ? "Yes" : "No"}
                    </td>
                    <td className="px-2 py-3 text-slate-500">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Page {result.page} of {result.totalPages} · {result.total} users
        </p>
      </DashboardCard>
    </main>
  );
}
