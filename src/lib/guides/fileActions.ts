"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireCreator } from "@/lib/profile";
import { createGuideDownloadUrl } from "@/lib/storage/service";
import { CREATOR_DASHBOARD_PATH, DASHBOARD_PATH } from "@/lib/routes";
import { attachGuideFiles, getGuideById, type AttachGuideFilesInput } from "./service";

function guidePath(id: string) {
  return `/dashboard/creator/guides/${id}`;
}

function revalidateGuideViews(id: string) {
  revalidatePath(guidePath(id));
  revalidatePath(CREATOR_DASHBOARD_PATH);
  revalidatePath(DASHBOARD_PATH);
}

export type AttachGuideFilesActionResult =
  | { success: true; previousPdfPath: string | null; previousThumbnailPath: string | null }
  | { success: false; error: string };

/**
 * Records Storage paths (already uploaded directly to Storage by the client,
 * which only ever succeeds inside the caller's own RLS-enforced folder) onto
 * a guide the caller owns. Shared by the initial upload flow and by file
 * replacement on the guide management page.
 */
export async function attachGuideFilesAction(
  guideId: string,
  paths: AttachGuideFilesInput,
): Promise<AttachGuideFilesActionResult> {
  const result = await attachGuideFiles(guideId, paths);

  if (!result.success) {
    return { success: false, error: result.error };
  }

  revalidateGuideViews(guideId);

  return {
    success: true,
    previousPdfPath: result.previousPdfPath,
    previousThumbnailPath: result.previousThumbnailPath,
  };
}

export type DownloadUrlActionResult = { success: true; url: string } | { success: false; error: string };

/** Generates a short-lived signed URL so a creator can preview/download
 * their own private PDF. The same primitive the future purchase-download
 * flow will reuse, gated by a purchase check instead of an ownership check.
 * Ownership is re-verified here (not just trusted from the client) via
 * `getGuideById`, which returns null for guides the caller doesn't own. */
export async function createGuideDownloadUrlAction(guideId: string): Promise<DownloadUrlActionResult> {
  await requireCreator();
  const guide = await getGuideById(guideId);

  if (!guide) {
    return { success: false, error: "Guide not found." };
  }
  if (!guide.pdf_path) {
    return { success: false, error: "No PDF has been uploaded for this guide yet." };
  }

  const supabase = await createClient();
  return createGuideDownloadUrl(supabase, guide.pdf_path);
}
