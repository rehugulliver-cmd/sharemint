import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/branding";

export const metadata: Metadata = {
  title: "Affiliate Dashboard",
  description: `Your ${SITE_NAME} affiliate dashboard.`,
};

export default function AffiliateDashboardPage() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
      <div className="rounded-2xl bg-white p-10 text-center shadow-md shadow-slate-200/60 ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          Welcome to your dashboard.
        </h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">
          Affiliate account · {SITE_NAME} mock authentication only
        </p>
      </div>
    </main>
  );
}
