import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { requireUser } from "@/lib/profile";
import { CREATOR_DASHBOARD_PATH, DASHBOARD_PATH } from "@/lib/routes";
import { CreatorOnboardingForm } from "@/components/dashboard/CreatorOnboardingForm";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Become a Creator",
  description: "Set up your ShareMint creator profile and start selling guides.",
};

export default async function CreatorOnboardingPage() {
  const currentUser = await requireUser();

  if (!currentUser.profile) {
    return (
      <main className="mx-auto max-w-lg text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Profile required
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Your ShareMint profile is missing. Please sign out and create your
          account again, or contact support.
        </p>
        <Button href={DASHBOARD_PATH} className="mt-6">
          Back to Dashboard
        </Button>
      </main>
    );
  }

  if (currentUser.profile.creator_status === "suspended") {
    return (
      <main className="mx-auto max-w-lg text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
          Creator access unavailable
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Creator features are currently unavailable for this account.
        </p>
        <Button href={DASHBOARD_PATH} className="mt-6" variant="secondary">
          Back to Dashboard
        </Button>
      </main>
    );
  }

  if (currentUser.profile.creator_enabled) {
    redirect(CREATOR_DASHBOARD_PATH);
  }

  return (
    <main>
      <div className="mx-auto max-w-2xl">
        <CreatorOnboardingForm />
        <p className="mt-6 text-center text-sm text-slate-500">
          Already browsing as a customer?{" "}
          <Link
            href={DASHBOARD_PATH}
            className="font-medium text-brand-600 hover:text-brand-700"
          >
            Return to your dashboard
          </Link>
          . One ShareMint account covers buying, creating, and affiliating.
        </p>
      </div>
    </main>
  );
}
