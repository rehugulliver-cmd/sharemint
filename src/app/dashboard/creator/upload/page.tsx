import type { Metadata } from "next";
import { UploadGuideForm } from "@/components/dashboard/UploadGuideForm";
import { requireCreator } from "@/lib/profile";

export const metadata: Metadata = {
  title: "Create Guide",
  description: "Create a new draft guide for your creator store.",
};

export default async function UploadGuidePage() {
  await requireCreator();

  return (
    <main>
      <div className="mx-auto max-w-3xl">
        <UploadGuideForm />
      </div>
    </main>
  );
}
