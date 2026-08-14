"use server";

import { createGuideReport } from "@/lib/admin/reports";

export type ReportGuideState = {
  error: string | null;
  success?: boolean;
};

export async function reportGuideAction(
  _prev: ReportGuideState,
  formData: FormData,
): Promise<ReportGuideState> {
  const guideId = String(formData.get("guideId") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!guideId) {
    return { error: "Guide is required." };
  }

  const result = await createGuideReport({
    guideId,
    reason,
    description: description || undefined,
  });

  if (!result.success) {
    return { error: result.error };
  }

  return { error: null, success: true };
}
