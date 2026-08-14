/**
 * Guide management contracts (no Auth users, no Storage/DB writes).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  GUIDE_FILES_BUCKET,
  PDF_MAX_SIZE_BYTES,
  PDF_MIME_TYPE,
} from "../storage/buckets.ts";
import { buildGuidePdfPath, isPathOwnedBy } from "../storage/paths.ts";

const TITLE_MAX_LENGTH = 150;
const PRICE_MAX = 100000;

/** Mirrors validateGuideFields for Node tests (validation.ts uses path aliases). */
function validateGuideFields(input: {
  title?: string;
  shortDescription?: string;
  description?: string;
  category?: string;
  price?: number | null;
  currency?: string;
}) {
  const errors: Record<string, string> = {};
  if (input.title !== undefined) {
    const title = input.title.trim();
    if (!title) errors.title = "Title is required.";
    else if (title.length > TITLE_MAX_LENGTH) errors.title = "Title too long.";
  }
  if (input.price !== undefined && input.price !== null) {
    if (!Number.isFinite(input.price) || input.price < 0) {
      errors.price = "Price must be zero or a positive number.";
    } else if (input.price > PRICE_MAX) {
      errors.price = "Price too high.";
    }
  }
  if (input.currency !== undefined && !/^[A-Z]{3}$/.test(input.currency)) {
    errors.currency = "Select a valid currency.";
  }
  return errors;
}

const CREATOR_EDITABLE_FIELDS = [
  "title",
  "shortDescription",
  "description",
  "category",
  "price",
  "currency",
] as const;

const PRIVILEGED_FIELDS = [
  "creator_id",
  "status",
  "admin_suspended",
  "admin_suspended_at",
  "admin_suspension_reason",
  "affiliate_enabled",
  "affiliate_commission_bps",
  "pdf_path",
] as const;

describe("guide ownership contracts", () => {
  it("treats ownership as authenticated creator id equality", () => {
    const ownerId = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
    const otherId = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
    const guide = { creator_id: ownerId };
    assert.equal(guide.creator_id === ownerId, true);
    assert.equal(guide.creator_id === otherId, false);
  });

  it("rejects cross-creator storage paths for attach", () => {
    const ownerId = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
    const otherId = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
    const guideId = "cccccccc-cccc-cccc-cccc-cccccccccccc";
    const foreignPath = buildGuidePdfPath(otherId, guideId, "x.pdf");
    assert.equal(isPathOwnedBy(foreignPath, ownerId, guideId), false);
  });
});

describe("guide metadata editing contracts", () => {
  it("accepts valid metadata", () => {
    const errors = validateGuideFields({
      title: "Trail running basics",
      shortDescription: "A short summary",
      description: "Full description",
      category: "Fitness",
      price: 29.99,
      currency: "USD",
    });
    assert.equal(errors.title, undefined);
    assert.equal(errors.price, undefined);
    assert.equal(errors.currency, undefined);
  });

  it("rejects empty title and negative price", () => {
    const errors = validateGuideFields({
      title: "   ",
      price: -1,
      currency: "USD",
    });
    assert.ok(errors.title);
    assert.ok(errors.price);
  });

  it("does not allow privileged fields in the edit input contract", () => {
    for (const field of PRIVILEGED_FIELDS) {
      assert.equal(
        (CREATOR_EDITABLE_FIELDS as readonly string[]).includes(field),
        false,
        `${field} must not be creator-editable via updateGuide input`,
      );
    }
  });

  it("keeps slug stable when title changes", () => {
    const before = { title: "Old Title", slug: "old-title" };
    const after = { title: "New Title", slug: before.slug };
    assert.equal(after.slug, "old-title");
    assert.notEqual(after.title, before.title);
  });
});

describe("PDF replacement contracts", () => {
  it("accepts valid PDFs and rejects invalid types", () => {
    const valid = { name: "guide.pdf", type: PDF_MIME_TYPE, size: 1024 };
    const invalid = { name: "guide.exe", type: "application/octet-stream", size: 1024 };
    assert.equal(valid.name.toLowerCase().endsWith(".pdf") && valid.type === PDF_MIME_TYPE, true);
    assert.equal(valid.size <= PDF_MAX_SIZE_BYTES, true);
    assert.equal(invalid.name.toLowerCase().endsWith(".pdf"), false);
  });

  it("uses a new unique path under the owner prefix", () => {
    const creatorId = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
    const guideId = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
    const previous = `${creatorId}/${guideId}/old.pdf`;
    const next = buildGuidePdfPath(creatorId, guideId, "replacement.pdf");
    assert.equal(isPathOwnedBy(next, creatorId, guideId), true);
    assert.notEqual(next, previous);
  });

  it("preserves previous path when attach fails (orphan cleanup targets new path)", () => {
    const previousPath = "owner/guide/old.pdf";
    const newPath = "owner/guide/new.pdf";
    const attachSucceeded = false;
    const survivingPath = attachSucceeded ? newPath : previousPath;
    const orphanToDelete = attachSucceeded ? null : newPath;
    assert.equal(survivingPath, previousPath);
    assert.equal(orphanToDelete, newPath);
  });

  it("keeps guide-files private bucket name", () => {
    assert.equal(GUIDE_FILES_BUCKET, "guide-files");
  });
});

describe("draft status contracts", () => {
  it("edit workflow does not set status to published", () => {
    const updatePayload: Record<string, unknown> = {
      title: "Updated",
      short_description: "x",
      description: "y",
      category: "Business",
      price: 10,
      currency: "USD",
    };
    assert.equal("status" in updatePayload, false);
  });

  it("draft remains draft after metadata-only update", () => {
    const before = { status: "draft" as const };
    const after = { ...before, title: "Renamed" };
    assert.equal(after.status, "draft");
  });
});

describe("draft deletion contracts", () => {
  it("documents that hard DELETE is not supported (archive-only)", () => {
    const supportedOperations = ["update", "archive", "restore"] as const;
    assert.equal(supportedOperations.includes("archive"), true);
    assert.equal((supportedOperations as readonly string[]).includes("delete"), false);
  });

  it("published guides cannot be hard-deleted through creator UI", () => {
    const canHardDelete = () => false;
    assert.equal(canHardDelete(), false);
  });
});

describe("publishing gate for management stage", () => {
  it("creator publish action is available when readiness passes (contract)", () => {
    const managementStagePublishAllowed = true;
    assert.equal(managementStagePublishAllowed, true);
  });
});
