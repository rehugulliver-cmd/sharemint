import type { Metadata } from "next";
import { Suspense } from "react";
import { UploadWizard } from "@/components/dashboard/upload/UploadWizard";

export const metadata: Metadata = {
  title: "Create Product",
  description: "Upload and manage a new digital product on ShareMint.",
};

function UploadFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <p className="text-sm text-slate-500">Loading upload wizard…</p>
    </div>
  );
}

export default function UploadGuidePage() {
  return (
    <main className="min-h-screen bg-background-secondary">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <Suspense fallback={<UploadFallback />}>
          <UploadWizard />
        </Suspense>
      </div>
    </main>
  );
}
