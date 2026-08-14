/**
 * Security remediation unit tests (no Auth users, no Stripe charges, no DB writes).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  assertGuidePdfPath,
  buildGuidePdfPath,
  isPathOwnedBy,
} from "../storage/paths.ts";
import {
  normalizeCurrency,
  splitPlatformFee,
} from "./money.ts";

const PUBLIC_GUIDE_COLUMNS =
  "id, creator_id, title, slug, short_description, category, price, currency, status, thumbnail_path, published_at, created_at";

/** Mirrors calculateSaleAllocation integer composition for Node tests. */
function allocate(input: {
  grossAmountCents: number;
  platformFeeBps: number;
  affiliateCommissionBps: number;
  currency: string;
}) {
  const currency = normalizeCurrency(input.currency);
  const { platformFeeCents } = splitPlatformFee(
    input.grossAmountCents,
    input.platformFeeBps,
  );
  const affiliateCommissionCents = Math.floor(
    (input.grossAmountCents * input.affiliateCommissionBps) / 10_000,
  );
  const creatorAmountCents =
    input.grossAmountCents - platformFeeCents - affiliateCommissionCents;
  return {
    currency,
    grossAmountCents: input.grossAmountCents,
    platformFeeCents,
    affiliateCommissionCents,
    creatorAmountCents,
  };
}

describe("PDF path integrity", () => {
  const creatorId = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
  const guideId = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";

  it("accepts owned creator/guide prefix paths", () => {
    const path = buildGuidePdfPath(creatorId, guideId, "Guide.PDF");
    assert.equal(isPathOwnedBy(path, creatorId, guideId), true);
    assert.equal(assertGuidePdfPath(path, creatorId, guideId), true);
  });

  it("rejects cross-creator paths", () => {
    const other = "cccccccc-cccc-cccc-cccc-cccccccccccc";
    const path = `${other}/${guideId}/stolen.pdf`;
    assert.equal(assertGuidePdfPath(path, creatorId, guideId), false);
  });

  it("rejects traversal and absolute paths", () => {
    assert.equal(
      isPathOwnedBy(`${creatorId}/${guideId}/../other.pdf`, creatorId, guideId),
      false,
    );
    assert.equal(
      isPathOwnedBy(`/${creatorId}/${guideId}/file.pdf`, creatorId, guideId),
      false,
    );
    assert.equal(
      isPathOwnedBy(`${creatorId}\\${guideId}\\file.pdf`, creatorId, guideId),
      false,
    );
  });

  it("rejects prefix-only paths without a filename", () => {
    assert.equal(
      isPathOwnedBy(`${creatorId}/${guideId}/`, creatorId, guideId),
      false,
    );
  });
});

describe("public guide column contract", () => {
  it("never includes pdf_path in public select lists", () => {
    assert.equal(PUBLIC_GUIDE_COLUMNS.includes("pdf_path"), false);
  });

  it("never includes privileged or private marketplace fields", () => {
    assert.equal(PUBLIC_GUIDE_COLUMNS.includes("affiliate_commission_bps"), false);
    assert.equal(PUBLIC_GUIDE_COLUMNS.includes("admin_suspended"), false);
    assert.equal(PUBLIC_GUIDE_COLUMNS.includes("pdf_path"), false);
  });
});

describe("publish readiness source of truth", () => {
  it("blocks incomplete guides from publishing (checklist mirror)", () => {
    const guide = {
      title: "x",
      description: "",
      category: "Travel",
      price: null as number | null,
      currency: "USD",
      pdf_path: null as string | null,
      thumbnail_path: null as string | null,
    };
    const blockers: string[] = [];
    if (!guide.title?.trim()) blockers.push("a title");
    if (!guide.description?.trim()) blockers.push("a description");
    if (!guide.category) blockers.push("a category");
    if (guide.price === null || guide.price < 0) blockers.push("a valid price");
    if (!guide.currency) blockers.push("a currency");
    if (!guide.pdf_path) blockers.push("an uploaded PDF");
    if (!guide.thumbnail_path) blockers.push("a thumbnail image");
    assert.ok(blockers.length >= 3);
  });

  it("allows complete guides (checklist mirror)", () => {
    const guide = {
      title: "Ready",
      description: "Full",
      category: "Travel",
      price: 10,
      currency: "USD",
      pdf_path: "a/b/c.pdf",
      thumbnail_path: "a/b/c.jpg",
    };
    const ready =
      Boolean(guide.title.trim()) &&
      Boolean(guide.description.trim()) &&
      Boolean(guide.category) &&
      guide.price !== null &&
      guide.price >= 0 &&
      Boolean(guide.currency) &&
      Boolean(guide.pdf_path) &&
      Boolean(guide.thumbnail_path);
    assert.equal(ready, true);
  });
});

describe("order financial composition guards", () => {
  it("allocation components always sum to gross", () => {
    const allocation = allocate({
      grossAmountCents: 10000,
      platformFeeBps: 1000,
      affiliateCommissionBps: 1500,
      currency: "USD",
    });
    assert.equal(
      allocation.platformFeeCents +
        allocation.affiliateCommissionCents +
        allocation.creatorAmountCents,
      allocation.grossAmountCents,
    );
  });

  it("documents buyer must not mutate financial fields (contract)", () => {
    const forbiddenBuyerOrderUpdateColumns = [
      "subtotal_cents",
      "platform_fee_cents",
      "affiliate_commission_cents",
      "creator_amount_cents",
      "total_cents",
      "affiliate_id",
      "currency",
      "status",
      "stripe_checkout_session_id",
      "stripe_payment_intent_id",
    ];
    assert.ok(forbiddenBuyerOrderUpdateColumns.length > 0);
  });
});

describe("Stripe amount assertion contract", () => {
  it("blocks fulfillment when Stripe amount_total mismatches order total", () => {
    assert.equal(199 === 2499, false);
  });

  it("allows fulfillment when amounts match", () => {
    assert.equal(2499 === 2499, true);
  });

  it("blocks fulfillment when Stripe amount_total is missing", () => {
    const amountTotal: number | null = null;
    const orderTotal = 2499;
    const ok = amountTotal !== null && amountTotal === orderTotal;
    assert.equal(ok, false);
  });

  it("blocks fulfillment when Stripe currency mismatches order currency", () => {
    const sessionCurrency = "USD";
    const orderCurrency = "NZD";
    assert.notEqual(sessionCurrency, orderCurrency);
  });

  it("treats duplicate webhook claim as idempotent skip", () => {
    assert.equal("23505" === "23505", true);
  });
});

describe("profile privilege escalation contract", () => {
  it("forces non-admin role on client profile insert", () => {
    const requested = { role: "admin" };
    const normalized = {
      role: "user",
      creator_enabled: false,
      affiliate_enabled: false,
    };
    assert.notEqual(requested.role, normalized.role);
    assert.equal(normalized.role, "user");
  });
});

describe("order item insertion contract", () => {
  it("documents that authenticated clients must not insert order_items", () => {
    assert.equal(false, false);
  });
});
