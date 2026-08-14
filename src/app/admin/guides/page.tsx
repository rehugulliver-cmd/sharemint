import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { listAdminGuides } from "@/lib/admin/guides";
import { parsePage } from "@/lib/admin/constants";
import {
  suspendGuideAction,
  unsuspendGuideAction,
  unpublishGuideAction,
} from "@/app/admin/actions";
import { ADMIN_USERS_PATH } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Admin Guides",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ page?: string; status?: string; q?: string }>;
};

export default async function AdminGuidesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const result = await listAdminGuides({
    page: parsePage(params.page),
    status: params.status,
    search: params.q,
  });

  return (
    <main className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Guides
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Moderate marketplace guides. Suspension hides from browse/purchase
          without deleting files or sales.
        </p>
      </div>

      <form className="flex flex-wrap gap-2" method="get">
        <input
          type="search"
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="Search title"
          className="h-10 min-w-[12rem] flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm"
        />
        <select
          name="status"
          defaultValue={params.status ?? ""}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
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
                <th className="px-2 py-2">Guide</th>
                <th className="px-2 py-2">Creator</th>
                <th className="px-2 py-2">Status</th>
                <th className="px-2 py-2">Price</th>
                <th className="px-2 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {result.guides.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-2 py-8 text-center text-slate-500">
                    No guides found.
                  </td>
                </tr>
              ) : (
                result.guides.map((guide) => (
                  <tr key={guide.id} className="border-b border-slate-50 align-top">
                    <td className="px-2 py-3">
                      <div className="flex gap-3">
                        <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded bg-slate-200">
                          {guide.thumbnailUrl ? (
                            <Image
                              src={guide.thumbnailUrl}
                              alt=""
                              fill
                              className="object-cover"
                              sizes="40px"
                            />
                          ) : null}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{guide.title}</p>
                          <p className="text-xs text-slate-400">
                            {guide.category ?? "Uncategorised"}
                            {guide.slug ? (
                              <>
                                {" · "}
                                <Link
                                  href={`/guides/${guide.slug}`}
                                  className="text-brand-700 hover:underline"
                                >
                                  View
                                </Link>
                              </>
                            ) : null}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-3">
                      <Link
                        href={`${ADMIN_USERS_PATH}/${guide.creatorId}`}
                        className="text-brand-700 hover:underline"
                      >
                        {guide.creatorName}
                      </Link>
                    </td>
                    <td className="px-2 py-3">
                      {guide.status}
                      {guide.adminSuspended ? " · suspended" : ""}
                    </td>
                    <td className="px-2 py-3">
                      {guide.price == null
                        ? "—"
                        : `${guide.currency} ${Number(guide.price).toFixed(2)}`}
                    </td>
                    <td className="space-y-2 px-2 py-3">
                      {guide.adminSuspended ? (
                        <form action={unsuspendGuideAction}>
                          <input type="hidden" name="guideId" value={guide.id} />
                          <ConfirmSubmitButton
                            confirmMessage="Restore this guide to marketplace visibility (if still published)?"
                            variant="secondary"
                          >
                            Unsuspend
                          </ConfirmSubmitButton>
                        </form>
                      ) : (
                        <form action={suspendGuideAction} className="space-y-2">
                          <input type="hidden" name="guideId" value={guide.id} />
                          <input
                            type="text"
                            name="reason"
                            placeholder="Reason (optional)"
                            className="h-8 w-full rounded border border-slate-200 px-2 text-xs"
                          />
                          <ConfirmSubmitButton confirmMessage="Suspend this guide? It will leave browse/search and cannot be purchased. Ownership and financial history stay intact.">
                            Suspend
                          </ConfirmSubmitButton>
                        </form>
                      )}
                      {guide.status === "published" ? (
                        <form action={unpublishGuideAction}>
                          <input type="hidden" name="guideId" value={guide.id} />
                          <ConfirmSubmitButton
                            confirmMessage="Unpublish this guide (archive)? It will leave the marketplace. Purchases and ledger remain intact."
                            variant="outline"
                          >
                            Unpublish
                          </ConfirmSubmitButton>
                        </form>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Page {result.page} of {result.totalPages} · {result.total} guides
        </p>
      </DashboardCard>
    </main>
  );
}
