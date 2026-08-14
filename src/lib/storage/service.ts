import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { GUIDE_FILES_BUCKET, GUIDE_THUMBNAILS_BUCKET, PDF_MIME_TYPE } from "./buckets";
import { buildGuidePdfPath, buildGuideThumbnailPath } from "./paths";

/**
 * StorageService — thin, isomorphic wrappers around Supabase Storage for
 * guide files. Every function takes a `SupabaseClient` so it can run against
 * either the browser client (direct-to-Storage uploads, subject to the same
 * RLS policies as any other authenticated request) or the server client
 * (signed URLs, best-effort cleanup from Server Actions).
 */

export type StorageUploadResult = { success: true; path: string } | { success: false; error: string };

export async function uploadGuidePdf(
  supabase: SupabaseClient<Database>,
  creatorId: string,
  guideId: string,
  file: File,
): Promise<StorageUploadResult> {
  const path = buildGuidePdfPath(creatorId, guideId, file.name);
  const { error } = await supabase.storage
    .from(GUIDE_FILES_BUCKET)
    .upload(path, file, { contentType: PDF_MIME_TYPE, upsert: false });

  if (error) {
    return {
      success: false,
      error: "Could not upload the PDF. Check the file type and size, then try again.",
    };
  }
  return { success: true, path };
}

export async function uploadGuideThumbnail(
  supabase: SupabaseClient<Database>,
  creatorId: string,
  guideId: string,
  file: File,
): Promise<StorageUploadResult> {
  const path = buildGuideThumbnailPath(creatorId, guideId, file.name);
  const { error } = await supabase.storage
    .from(GUIDE_THUMBNAILS_BUCKET)
    .upload(path, file, { contentType: file.type || undefined, upsert: false });

  if (error) {
    return {
      success: false,
      error:
        "Could not upload the thumbnail. Check the image type and size, then try again.",
    };
  }
  return { success: true, path };
}

/** Best-effort delete — failures are swallowed since this is only ever used
 * for cleanup/rollback, and a leftover object is preferable to a crash. */
export async function deleteGuideFile(
  supabase: SupabaseClient<Database>,
  path: string,
): Promise<void> {
  try {
    await supabase.storage.from(GUIDE_FILES_BUCKET).remove([path]);
  } catch {
    // Cleanup is best-effort; the object may already be gone.
  }
}

export async function deleteGuideThumbnail(
  supabase: SupabaseClient<Database>,
  path: string,
): Promise<void> {
  try {
    await supabase.storage.from(GUIDE_THUMBNAILS_BUCKET).remove([path]);
  } catch {
    // Cleanup is best-effort; the object may already be gone.
  }
}

export type SignedUrlResult = { success: true; url: string } | { success: false; error: string };

/**
 * Generates a short-lived signed URL for a private PDF.
 * Creators use the user-scoped client (Storage RLS). Buyers use the
 * service-role client only after purchase + paid-order checks in
 * `/api/guides/[id]/download`. Never store signed URLs in the database.
 */
export async function createGuideDownloadUrl(
  supabase: SupabaseClient<Database>,
  path: string,
  expiresInSeconds = 300,
): Promise<SignedUrlResult> {
  const { data, error } = await supabase.storage
    .from(GUIDE_FILES_BUCKET)
    .createSignedUrl(path, expiresInSeconds);

  if (error || !data) {
    return { success: false, error: error?.message ?? "Could not create a download link." };
  }
  return { success: true, url: data.signedUrl };
}

/**
 * Public thumbnail URLs are deterministic — no signing or network call
 * needed — so this is a pure string builder rather than a Storage API call.
 */
export function getGuideThumbnailPublicUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  const { url } = getSupabaseEnv();
  return `${url}/storage/v1/object/public/${GUIDE_THUMBNAILS_BUCKET}/${path}`;
}

/** Extracts a human-friendly filename from a Storage path for display. */
export function fileNameFromPath(path: string | null | undefined): string | null {
  if (!path) return null;
  const segments = path.split("/");
  return segments[segments.length - 1] || null;
}
