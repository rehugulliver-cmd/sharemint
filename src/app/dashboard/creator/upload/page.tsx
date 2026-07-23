import type { Metadata } from "next";
import { UploadGuideForm } from "@/components/dashboard/UploadGuideForm";

export const metadata: Metadata = {
  title: "Upload Guide — GuideMarket",
  description: "Upload a new digital guide to your creator store.",
};

export default function UploadGuidePage() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <UploadGuideForm />
      </div>
    </main>
  );
}
