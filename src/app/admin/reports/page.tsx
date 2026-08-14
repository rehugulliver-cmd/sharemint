import type { Metadata } from "next";
import Link from "next/link";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { listAdminReports } from "@/lib/admin/reports";
import { parsePage } from "@/lib/admin/constants";
import { updateReportStatusAction } from "@/app/admin/actions";
import { ADMIN_GUIDES_PATH } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Admin Reports",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ page?: string; status?: string }>;
};

export default async function AdminReportsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const result = await listAdminReports({
    page: parsePage(params.page),
    status: params.status,
  });

  return (
    <main className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Reports
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Review marketplace reports. History is retained — status changes are
          audited.
        </p>
      </div>

      <form method="get" className="flex flex-wrap gap-2">
        <select
          name="status"
          defaultValue={params.status ?? ""}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="">All</option>
          <option value="open">Open</option>
          <option value="reviewing">Reviewing</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
        <button
          type="submit"
          className="h-10 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white"
        >
          Filter
        </button>
      </form>

      <div className="space-y-4">
        {result.reports.length === 0 ? (
          <DashboardCard>
            <p className="text-sm text-slate-500">No reports found.</p>
          </DashboardCard>
        ) : (
          result.reports.map((report) => (
            <DashboardCard key={report.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">
                    {report.guideTitle}{" "}
                    <span className="text-xs font-normal uppercase text-slate-400">
                      {report.status}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Reason: {report.reason}
                  </p>
                  {report.description ? (
                    <p className="mt-1 text-sm text-slate-500">
                      {report.description}
                    </p>
                  ) : null}
                  <p className="mt-2 text-xs text-slate-400">
                    Reporter {report.reporterLabel} ·{" "}
                    {new Date(report.createdAt).toLocaleString()} ·{" "}
                    <Link
                      href={ADMIN_GUIDES_PATH}
                      className="text-brand-700 hover:underline"
                    >
                      Guides
                    </Link>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {report.status === "open" ? (
                    <form action={updateReportStatusAction}>
                      <input type="hidden" name="reportId" value={report.id} />
                      <input type="hidden" name="status" value="reviewing" />
                      <ConfirmSubmitButton
                        confirmMessage="Mark this report as under review?"
                        variant="secondary"
                      >
                        Mark reviewing
                      </ConfirmSubmitButton>
                    </form>
                  ) : null}
                  {report.status === "open" || report.status === "reviewing" ? (
                    <>
                      <form action={updateReportStatusAction}>
                        <input type="hidden" name="reportId" value={report.id} />
                        <input type="hidden" name="status" value="resolved" />
                        <ConfirmSubmitButton
                          confirmMessage="Resolve this report? History is kept."
                          variant="primary"
                        >
                          Resolve
                        </ConfirmSubmitButton>
                      </form>
                      <form action={updateReportStatusAction}>
                        <input type="hidden" name="reportId" value={report.id} />
                        <input type="hidden" name="status" value="dismissed" />
                        <ConfirmSubmitButton
                          confirmMessage="Dismiss this report? History is kept."
                          variant="outline"
                        >
                          Dismiss
                        </ConfirmSubmitButton>
                      </form>
                    </>
                  ) : null}
                </div>
              </div>
            </DashboardCard>
          ))
        )}
      </div>
      <p className="text-xs text-slate-500">
        Page {result.page} of {result.totalPages} · {result.total} reports
      </p>
    </main>
  );
}
