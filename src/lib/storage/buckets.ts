/**
 * Single source of truth for Storage bucket names and upload limits. These
 * mirror the constraints enforced at the bucket level in
 * supabase/migrations/20260810034031_guide_storage_buckets.sql — if either
 * side drifts, Supabase Storage itself will reject the upload.
 */
export const GUIDE_FILES_BUCKET = "guide-files";
export const GUIDE_THUMBNAILS_BUCKET = "guide-thumbnails";

export const PDF_MAX_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB
export const THUMBNAIL_MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const PDF_MIME_TYPE = "application/pdf";
export const THUMBNAIL_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const THUMBNAIL_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];
