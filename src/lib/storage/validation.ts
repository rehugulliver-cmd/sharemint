import {
  PDF_MAX_SIZE_BYTES,
  PDF_MIME_TYPE,
  THUMBNAIL_EXTENSIONS,
  THUMBNAIL_MAX_SIZE_BYTES,
  THUMBNAIL_MIME_TYPES,
} from "./buckets";

export type FileValidationResult = { valid: true } | { valid: false; error: string };

function formatMb(bytes: number): string {
  return `${Math.round(bytes / (1024 * 1024))} MB`;
}

/**
 * Shared client + server validation for the guide PDF. Never trust the file
 * extension alone — the declared MIME type and byte size are also checked,
 * and the `guide-files` bucket itself additionally enforces these same
 * limits at the Storage layer as a second, unbypassable line of defense.
 */
export function validatePdfFile(file: File | null | undefined): FileValidationResult {
  if (!file) {
    return { valid: false, error: "Select a PDF file for your guide." };
  }
  if (file.size === 0) {
    return { valid: false, error: "That PDF file appears to be empty." };
  }
  if (!file.name.toLowerCase().endsWith(".pdf")) {
    return { valid: false, error: "The guide file must be a .pdf document." };
  }
  if (file.type && file.type !== PDF_MIME_TYPE) {
    return { valid: false, error: "The guide file must be a valid PDF document." };
  }
  if (file.size > PDF_MAX_SIZE_BYTES) {
    return { valid: false, error: `PDF files must be ${formatMb(PDF_MAX_SIZE_BYTES)} or smaller.` };
  }
  return { valid: true };
}

/** Thumbnails are optional — pass `undefined`/`null` when none was selected. */
export function validateThumbnailFile(file: File | null | undefined): FileValidationResult {
  if (!file) {
    return { valid: true };
  }
  if (file.size === 0) {
    return { valid: false, error: "That image file appears to be empty." };
  }
  const name = file.name.toLowerCase();
  const hasValidExtension = THUMBNAIL_EXTENSIONS.some((ext) => name.endsWith(ext));
  if (!hasValidExtension) {
    return { valid: false, error: "Thumbnails must be a JPG, PNG, or WEBP image." };
  }
  if (file.type && !THUMBNAIL_MIME_TYPES.includes(file.type as (typeof THUMBNAIL_MIME_TYPES)[number])) {
    return { valid: false, error: "Thumbnails must be a JPG, PNG, or WEBP image." };
  }
  if (file.size > THUMBNAIL_MAX_SIZE_BYTES) {
    return {
      valid: false,
      error: `Thumbnails must be ${formatMb(THUMBNAIL_MAX_SIZE_BYTES)} or smaller.`,
    };
  }
  return { valid: true };
}
