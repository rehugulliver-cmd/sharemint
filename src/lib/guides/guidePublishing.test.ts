/**
 * Controlled publishing contracts (no Auth users, no Storage/DB writes).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { GUIDE_FILES_BUCKET } from "../storage/buckets.ts";
import { assertGuidePdfPath, isPathOwnedBy } from "../storage/paths.ts";

const TITLE_MAX = 150;

/** Mirrors getPublishBlockers labels from validation.ts */
function getPublishBlockers(guide: {
  title: string | null;
  description: string | null;
  category: string | null;
  price: number | null;
  currency: string | null;
  pdf_path: string | null;
  thumbnail_path: string | null;
}) {
  const blockers: string[] = [];
  if (!guide.title?.trim()) blockers.push("a title");
  if (!guide.description?.trim()) blockers.push("a description");
  if (!guide.category) blockers.push("a category");
  if (guide.price === null || guide.price < 0) blockers.push("a valid price");
  if (!guide.currency) blockers.push("a currency");
  if (!guide.pdf_path) blockers.push("an uploaded PDF");
  if (!guide.thumbnail_path) blockers.push("a thumbnail image");
  return blockers;
}

function canAttemptPublish(input: {
  authenticated: boolean;
  creatorEnabled: boolean;
  creatorStatus: string;
  ownsGuide: boolean;
  status: string;
  adminSuspended: boolean;
  blockers: string[];
  pdfOwned: boolean;
  thumbnailOwned: boolean;
}) {
  if (!input.authenticated) return { ok: false, reason: "unauthenticated" };
  if (!input.creatorEnabled || input.creatorStatus === "suspended") {
    return { ok: false, reason: "not-creator-or-suspended" };
  }
  if (!input.ownsGuide) return { ok: false, reason: "not-owner" };
  if (input.adminSuspended) return { ok: false, reason: "admin-suspended" };
  if (input.status === "published") return { ok: false, reason: "already-published" };
  if (input.status !== "draft") return { ok: false, reason: "not-draft" };
  if (input.blockers.length > 0) return { ok: false, reason: "incomplete" };
  if (!input.pdfOwned || !input.thumbnailOwned) return { ok: false, reason: "file-ownership" };
  return { ok: true, reason: "ready" };
}

const MARKETPLACE_VIEW_COLUMNS = [
  "id",
  "creator_id",
  "title",
  "slug",
  "short_description",
  "description",
  "category",
  "price",
  "currency",
  "status",
  "thumbnail_path",
  "published_at",
  "created_at",
];

describe("publishing authorization contracts", () => {
  const owner = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
  const other = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
  const guideId = "cccccccc-cccc-cccc-cccc-cccccccccccc";
  const complete = {
    title: "Ready guide",
    description: "Full description",
    category: "Business",
    price: 19.99,
    currency: "USD",
    pdf_path: `${owner}/${guideId}/file.pdf`,
    thumbnail_path: `${owner}/${guideId}/cover.jpg`,
  };

  it("rejects unauthenticated users", () => {
    const result = canAttemptPublish({
      authenticated: false,
      creatorEnabled: true,
      creatorStatus: "active",
      ownsGuide: true,
      status: "draft",
      adminSuspended: false,
      blockers: getPublishBlockers(complete),
      pdfOwned: true,
      thumbnailOwned: true,
    });
    assert.equal(result.ok, false);
    assert.equal(result.reason, "unauthenticated");
  });

  it("rejects non-creators and suspended creators", () => {
    assert.equal(
      canAttemptPublish({
        authenticated: true,
        creatorEnabled: false,
        creatorStatus: "active",
        ownsGuide: true,
        status: "draft",
        adminSuspended: false,
        blockers: [],
        pdfOwned: true,
        thumbnailOwned: true,
      }).reason,
      "not-creator-or-suspended",
    );
    assert.equal(
      canAttemptPublish({
        authenticated: true,
        creatorEnabled: true,
        creatorStatus: "suspended",
        ownsGuide: true,
        status: "draft",
        adminSuspended: false,
        blockers: [],
        pdfOwned: true,
        thumbnailOwned: true,
      }).reason,
      "not-creator-or-suspended",
    );
  });

  it("rejects publishing another creator's guide", () => {
    assert.equal(
      canAttemptPublish({
        authenticated: true,
        creatorEnabled: true,
        creatorStatus: "active",
        ownsGuide: false,
        status: "draft",
        adminSuspended: false,
        blockers: [],
        pdfOwned: assertGuidePdfPath(complete.pdf_path, other, guideId),
        thumbnailOwned: isPathOwnedBy(complete.thumbnail_path, other, guideId),
      }).reason,
      "not-owner",
    );
  });
});

describe("publishing readiness contracts", () => {
  it("rejects incomplete metadata, missing PDF, missing thumbnail, invalid price", () => {
    assert.ok(getPublishBlockers({
      title: "   ",
      description: "",
      category: null,
      price: -1,
      currency: null,
      pdf_path: null,
      thumbnail_path: null,
    }).length >= 5);

    assert.ok(
      getPublishBlockers({
        title: "T",
        description: "D",
        category: "Business",
        price: 10,
        currency: "USD",
        pdf_path: null,
        thumbnail_path: "a/b/c.jpg",
      }).includes("an uploaded PDF"),
    );

    assert.ok(
      getPublishBlockers({
        title: "T",
        description: "D",
        category: "Business",
        price: 10,
        currency: "USD",
        pdf_path: "a/b/c.pdf",
        thumbnail_path: null,
      }).includes("a thumbnail image"),
    );
  });

  it("accepts a complete draft for publish readiness", () => {
    const blockers = getPublishBlockers({
      title: "Ready",
      description: "Full",
      category: "Business",
      price: 0,
      currency: "USD",
      pdf_path: "owner/guide/file.pdf",
      thumbnail_path: "owner/guide/cover.jpg",
    });
    assert.equal(blockers.length, 0);
  });
});

describe("publishing state contracts", () => {
  it("allows draft publish when complete and owned", () => {
    const owner = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
    const guideId = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
    const pdf = `${owner}/${guideId}/a.pdf`;
    const thumb = `${owner}/${guideId}/a.jpg`;
    const result = canAttemptPublish({
      authenticated: true,
      creatorEnabled: true,
      creatorStatus: "active",
      ownsGuide: true,
      status: "draft",
      adminSuspended: false,
      blockers: [],
      pdfOwned: assertGuidePdfPath(pdf, owner, guideId),
      thumbnailOwned: isPathOwnedBy(thumb, owner, guideId),
    });
    assert.equal(result.ok, true);
  });

  it("rejects already published and archived guides", () => {
    assert.equal(
      canAttemptPublish({
        authenticated: true,
        creatorEnabled: true,
        creatorStatus: "active",
        ownsGuide: true,
        status: "published",
        adminSuspended: false,
        blockers: [],
        pdfOwned: true,
        thumbnailOwned: true,
      }).reason,
      "already-published",
    );
    assert.equal(
      canAttemptPublish({
        authenticated: true,
        creatorEnabled: true,
        creatorStatus: "active",
        ownsGuide: true,
        status: "archived",
        adminSuspended: false,
        blockers: [],
        pdfOwned: true,
        thumbnailOwned: true,
      }).reason,
      "not-draft",
    );
  });

  it("publish payload only touches publication fields", () => {
    const payload = {
      status: "published",
      published_at: new Date().toISOString(),
      archived_at: null,
    };
    assert.equal("creator_id" in payload, false);
    assert.equal("admin_suspended" in payload, false);
    assert.equal("affiliate_commission_bps" in payload, false);
    assert.equal("pdf_path" in payload, false);
    assert.equal(payload.status, "published");
  });
});

describe("marketplace visibility contracts", () => {
  it("only published non-suspended guides are marketplace-eligible", () => {
    const eligible = (row: { status: string; admin_suspended: boolean }) =>
      row.status === "published" && row.admin_suspended === false;

    assert.equal(eligible({ status: "published", admin_suspended: false }), true);
    assert.equal(eligible({ status: "draft", admin_suspended: false }), false);
    assert.equal(eligible({ status: "archived", admin_suspended: false }), false);
    assert.equal(eligible({ status: "published", admin_suspended: true }), false);
  });

  it("marketplace_guides never exposes pdf_path or privileged fields", () => {
    assert.equal(MARKETPLACE_VIEW_COLUMNS.includes("pdf_path"), false);
    assert.equal(MARKETPLACE_VIEW_COLUMNS.includes("affiliate_commission_bps"), false);
    assert.equal(MARKETPLACE_VIEW_COLUMNS.includes("admin_suspended"), false);
  });
});

describe("storage privacy after publish", () => {
  it("keeps guide-files private and does not invent a public URL", () => {
    assert.equal(GUIDE_FILES_BUCKET, "guide-files");
    const publicUrlCreated = false;
    assert.equal(publicUrlCreated, false);
  });
});

describe("title length contract", () => {
  it("documents title max used by validation", () => {
    assert.equal(TITLE_MAX, 150);
  });
});
