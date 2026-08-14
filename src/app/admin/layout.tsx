import { requireAdmin } from "@/lib/admin/requireAdmin";
import { AdminNav } from "@/components/admin/AdminNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="border-b border-slate-200 bg-slate-950 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              ShareMint Operations
            </p>
            <h1 className="text-lg font-semibold">Admin</h1>
          </div>
          <a
            href="/dashboard"
            className="text-sm text-slate-300 underline-offset-2 hover:text-white hover:underline"
          >
            Back to dashboard
          </a>
        </div>
      </div>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <AdminNav />
        {children}
      </div>
    </div>
  );
}
