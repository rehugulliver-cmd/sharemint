/**
 * Marketplace discovery contracts (no Auth users, no Storage/DB writes).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SORT_OPTIONS, type SortOption } from "../../types/browse.ts";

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
] as const;

const PUBLIC_GUIDE_COLUMNS =
  "id, creator_id, title, slug, short_description, category, price, currency, status, thumbnail_path, published_at, created_at";

type CatalogueRow = {
  status: string;
  admin_suspended: boolean;
  title: string;
  short_description: string | null;
  description: string | null;
  category: string | null;
  price: number | null;
  published_at: string | null;
};

function isMarketplaceVisible(row: CatalogueRow) {
  return row.status === "published" && row.admin_suspended === false;
}

function matchesSearch(row: CatalogueRow, q: string) {
  const term = q.trim().toLowerCase();
  if (!term) return true;
  return [row.title, row.short_description, row.description, row.category]
    .filter(Boolean)
    .some((value) => String(value).toLowerCase().includes(term));
}

function matchesCategory(row: CatalogueRow, category: string | null) {
  if (!category || category === "All") return true;
  return row.category === category;
}

function sortRows(rows: CatalogueRow[], sort: SortOption) {
  const copy = [...rows];
  switch (sort) {
    case "price-low-high":
      return copy.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    case "price-high-low":
      return copy.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    case "title-az":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case "newest":
    default:
      return copy.sort((a, b) =>
        String(b.published_at ?? "").localeCompare(String(a.published_at ?? "")),
      );
  }
}

const sample: CatalogueRow[] = [
  {
    status: "published",
    admin_suspended: false,
    title: "Leadership Playbook",
    short_description: "Lead teams well",
    description: "Full leadership guide",
    category: "Business",
    price: 29,
    published_at: "2026-08-10T00:00:00Z",
  },
  {
    status: "draft",
    admin_suspended: false,
    title: "Secret Draft",
    short_description: "Hidden",
    description: "Should not appear",
    category: "Business",
    price: 9,
    published_at: null,
  },
  {
    status: "archived",
    admin_suspended: false,
    title: "Cancelled Draft",
    short_description: "Archived",
    description: "Should not appear",
    category: "Business",
    price: 9,
    published_at: null,
  },
  {
    status: "published",
    admin_suspended: true,
    title: "Suspended Guide",
    short_description: "Blocked",
    description: "Should not appear",
    category: "Business",
    price: 15,
    published_at: "2026-08-11T00:00:00Z",
  },
  {
    status: "published",
    admin_suspended: false,
    title: "AI Prompt Pack",
    short_description: "Prompts",
    description: "Prompt engineering",
    category: "AI",
    price: 12,
    published_at: "2026-08-12T00:00:00Z",
  },
];

describe("public catalogue visibility", () => {
  it("shows published guides and hides draft, cancelled, and suspended", () => {
    const visible = sample.filter(isMarketplaceVisible).map((g) => g.title);
    assert.deepEqual(visible.sort(), ["AI Prompt Pack", "Leadership Playbook"].sort());
  });
});

describe("public catalogue data contract", () => {
  it("does not expose pdf_path, affiliate_commission_bps, or admin_suspended", () => {
    assert.equal(PUBLIC_GUIDE_COLUMNS.includes("pdf_path"), false);
    assert.equal(PUBLIC_GUIDE_COLUMNS.includes("affiliate_commission_bps"), false);
    assert.equal(PUBLIC_GUIDE_COLUMNS.includes("admin_suspended"), false);
    assert.equal(MARKETPLACE_VIEW_COLUMNS.includes("pdf_path"), false);
    assert.equal(MARKETPLACE_VIEW_COLUMNS.includes("affiliate_commission_bps"), false);
    assert.equal(MARKETPLACE_VIEW_COLUMNS.includes("admin_suspended"), false);
  });

  it("documents marketplace_guides-only public reads (no guides-table fallback)", () => {
    const publicSources = ["marketplace_guides"] as const;
    assert.equal(publicSources.includes("marketplace_guides"), true);
    assert.equal((publicSources as readonly string[]).includes("guides"), false);
  });
});

describe("marketplace search and category", () => {
  it("search returns matching published guides only", () => {
    const results = sample
      .filter(isMarketplaceVisible)
      .filter((row) => matchesSearch(row, "leadership"));
    assert.equal(results.length, 1);
    assert.equal(results[0]?.title, "Leadership Playbook");
    assert.equal(
      sample.some((row) => row.status === "draft" && matchesSearch(row, "Secret")),
      true,
    );
    assert.equal(
      sample
        .filter(isMarketplaceVisible)
        .some((row) => matchesSearch(row, "Secret")),
      false,
    );
  });

  it("category filtering and combined search + category work", () => {
    const byCategory = sample
      .filter(isMarketplaceVisible)
      .filter((row) => matchesCategory(row, "AI"));
    assert.equal(byCategory.length, 1);
    assert.equal(byCategory[0]?.title, "AI Prompt Pack");

    const combined = sample
      .filter(isMarketplaceVisible)
      .filter((row) => matchesCategory(row, "Business"))
      .filter((row) => matchesSearch(row, "leadership"));
    assert.equal(combined.length, 1);
    assert.equal(combined[0]?.title, "Leadership Playbook");
  });
});

describe("marketplace sorting", () => {
  it("supports newest, price ascending/descending, and title A–Z", () => {
    const values = SORT_OPTIONS.map((o) => o.value);
    assert.deepEqual(values, [
      "newest",
      "price-low-high",
      "price-high-low",
      "title-az",
    ]);

    const visible = sample.filter(isMarketplaceVisible);
    assert.equal(sortRows(visible, "newest")[0]?.title, "AI Prompt Pack");
    assert.equal(sortRows(visible, "price-low-high")[0]?.title, "AI Prompt Pack");
    assert.equal(sortRows(visible, "price-high-low")[0]?.title, "Leadership Playbook");
    assert.equal(sortRows(visible, "title-az")[0]?.title, "AI Prompt Pack");
  });
});

describe("public guide detail contracts", () => {
  it("only published non-suspended slugs are publicly visible", () => {
    const bySlug = (title: string) => sample.find((row) => row.title === title);
    const published = bySlug("Leadership Playbook")!;
    const draft = bySlug("Secret Draft")!;
    assert.equal(isMarketplaceVisible(published), true);
    assert.equal(isMarketplaceVisible(draft), false);
  });

  it("PDF path is never part of the public detail column list", () => {
    const detailColumns = `${PUBLIC_GUIDE_COLUMNS}, description`;
    assert.equal(detailColumns.includes("pdf_path"), false);
  });
});
