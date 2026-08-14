import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Share2 } from "lucide-react";
import { AffiliateOnboardingForm } from "@/components/affiliate/AffiliateOnboardingForm";
import { requireUser } from "@/lib/profile";
import { DASHBOARD_AFFILIATE_PATH } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Activate Affiliate",
};

export default async function AffiliateOnboardingPage() {
  const currentUser = await requireUser();
  if (currentUser.profile?.affiliate_enabled) {
    redirect(DASHBOARD_AFFILIATE_PATH);
  }

  return (
    <main className="mx-auto max-w-lg space-y-8">
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <Share2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
          Become an affiliate
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Activate affiliate tools on your existing ShareMint account. No second
          login required.
        </p>
      </div>
      <AffiliateOnboardingForm />
    </main>
  );
}
