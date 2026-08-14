"use server";

import { createGuide } from "@/lib/guides/service";
import type { CreateGuideInput, GuideFieldErrors } from "@/lib/guides/types";

export type CreateDraftGuideResult =
  | { success: true; guideId: string; creatorId: string }
  | { success: false; error: string; fieldErrors?: GuideFieldErrors };

/**
 * Creates the draft guide record that anchors the Storage path
 * (`{creatorId}/{guideId}/...`) used by the rest of the upload flow. Returns
 * plain data instead of redirecting so the client can continue on to upload
 * the PDF/thumbnail and show stage-based progress before navigating away.
 */
export async function createDraftGuideForUploadAction(
  input: CreateGuideInput,
): Promise<CreateDraftGuideResult> {
  const result = await createGuide(input);

  if (!result.success) {
    return { success: false, error: result.error, fieldErrors: result.fieldErrors };
  }

  return { success: true, guideId: result.guide.id, creatorId: result.guide.creator_id };
}
