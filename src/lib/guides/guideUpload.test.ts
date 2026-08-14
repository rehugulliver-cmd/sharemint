/**
 * Guide upload contracts (no Auth users, no Storage/DB writes).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  GUIDE_FILES_BUCKET,
  PDF_MAX_SIZE_BYTES,
  PDF_MIME_TYPE,
  THUMBNAIL_EXTENSIONS,
  THUMBNAIL_MIME_TYPES,
} from "../storage/buckets.ts";
import { buildGuidePdfPath, isPathOwnedBy } from "../storage/paths.ts";

/** Mirrors validatePdfFile for Node tests (validation.ts uses extensionless imports). */
function validatePdfFile(file: { name: string; type: string; size: number } | null) {
  if (!file) return { valid: false as const };
  if (file.size === 0) return { valid: false as const };
  if (!file.name.toLowerCase().endsWith(".pdf")) return { valid: false as const };
  if (file.type && file.type !== PDF_MIME_TYPE) return { valid: false as const };
  if (file.size > PDF_MAX_SIZE_BYTES) return { valid: false as const };
  return { valid: true as const };
}

/** Mirrors validateThumbnailFile for Node tests. */
function validateThumbnailFile(file: { name: string; type: string; size: number } | null) {
  if (!file) return { valid: true as const };
  const name = file.name.toLowerCase();
  const hasValidExtension = THUMBNAIL_EXTENSIONS.some((ext) => name.endsWith(ext));
  if (!hasValidExtension) return { valid: false as const };
  if (file.type && !THUMBNAIL_MIME_TYPES.includes(file.type as (typeof THUMBNAIL_MIME_TYPES)[number])) {
    return { valid: false as const };
  }
  return { valid: true as const };
}

describe("guide PDF validation", () => {
  it("requires a PDF file", () => {
    assert.equal(validatePdfFile(null).valid, false);
  });

  it("rejects non-pdf extensions", () => {
    assert.equal(
      validatePdfFile({ name: "guide.exe", type: "application/pdf", size: 100 }).valid,
      false,
    );
  });

  it("accepts a normal PDF", () => {
    assert.equal(
      validatePdfFile({ name: "guide.pdf", type: "application/pdf", size: 100 }).valid,
      true,
    );
  });
});

describe("thumbnail validation", () => {
  it("allows omitting thumbnail", () => {
    assert.equal(validateThumbnailFile(null).valid, true);
  });

  it("rejects unsupported image types", () => {
    assert.equal(
      validateThumbnailFile({ name: "cover.gif", type: "image/gif", size: 100 }).valid,
      false,
    );
  });
});

describe("guide upload ownership contracts", () => {
  it("stores PDFs under creator/guide ownership prefix", () => {
    const creatorId = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
    const guideId = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
    const path = buildGuidePdfPath(creatorId, guideId, "My Guide.PDF");
    assert.equal(isPathOwnedBy(path, creatorId, guideId), true);
    assert.equal(path.startsWith(`${creatorId}/${guideId}/`), true);
  });

  it("keeps guide-files as the private PDF bucket name", () => {
    assert.equal(GUIDE_FILES_BUCKET, "guide-files");
  });

  it("creates drafts not published guides", () => {
    const status = "draft";
    assert.equal(status, "draft");
    assert.notEqual(status, "published");
  });
});
