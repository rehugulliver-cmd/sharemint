import { createClient } from "@/lib/supabase/server";
import { requireCreator, type CurrentUser } from "@/lib/profile";
import { assertGuidePdfPath, isPathOwnedBy } from "@/lib/storage/paths";
import { slugify, withSlugAttempt } from "./slug";
import { validateGuideFields, getPublishBlockers, formatBlockerList } from "./validation";
import {
  PUBLIC_GUIDE_COLUMNS,
  PUBLIC_GUIDE_DETAIL_COLUMNS,
} from "./publicCatalog";
import type {
  CreateGuideInput,
  Guide,
  GuideListItem,
  GuideResult,
  MarketplaceFilters,
  MarketplacePage,
  PublicGuideDetailRow,
  PublicGuideRow,
  UpdateGuideInput,
} from "./types";

const MAX_SLUG_ATTEMPTS = 25;
const POSTGRES_UNIQUE_VIOLATION = "23505";

const MARKETPLACE_DEFAULT_PAGE_SIZE = 24;
const MARKETPLACE_MAX_PAGE_SIZE = 60;

/** Escapes characters with special meaning inside an `ilike`/`.or()` filter
 * value: `%`/`_` are wildcards, and `,` would otherwise start a new clause. */
function escapeFilterValue(value: string): string {
  return value.replace(/[,%_]/g, (match) => `\\${match}`).slice(0, 200);
}

/**
 * GuideService — all guide business logic lives here, not in components or
 * pages. Every function resolves the authenticated creator itself via
 * `requireCreator()` rather than trusting a caller-supplied user/creator id,
 * and every read/write is additionally scoped to `creator_id = currentUser.id`
 * so Postgres RLS provides a second, independent layer of enforcement.
 */

async function findOwnedGuide(
  guideId: string,
  user: CurrentUser,
): Promise<Guide | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("guides")
    .select("*")
    .eq("id", guideId)
    .maybeSingle();

  if (!data || data.creator_id !== user.id) {
    // Either the guide doesn't exist, or it belongs to another creator.
    // Both cases are reported identically so we never leak existence of
    // guides that don't belong to the caller.
    return null;
  }

  return data;
}

export async function createGuide(input: CreateGuideInput): Promise<GuideResult> {
  const currentUser = await requireCreator();

  const fieldErrors = validateGuideFields(input);
  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  const supabase = await createClient();
  const baseSlug = slugify(input.title);

  for (let attempt = 1; attempt <= MAX_SLUG_ATTEMPTS; attempt++) {
    const slug = withSlugAttempt(baseSlug, attempt);

    const { data, error } = await supabase
      .from("guides")
      .insert({
        creator_id: currentUser.id,
        title: input.title.trim(),
        slug,
        short_description: input.shortDescription.trim() || null,
        description: input.description.trim() || null,
        category: input.category,
        price: input.price,
        currency: input.currency,
        status: "draft",
      })
      .select()
      .single();

    if (!error) {
      return { success: true, guide: data };
    }

    // A slug collision is the only error we retry on — every other error
    // (e.g. the RLS creator_enabled check failing) should surface immediately.
    if (error.code !== POSTGRES_UNIQUE_VIOLATION) {
      return {
        success: false,
        error: "Could not create this guide. Please try again.",
      };
    }
  }

  return {
    success: false,
    error: "Could not generate a unique link for this guide. Try a different title.",
  };
}

/** Fetches the authenticated creator's own guides, most recently updated first. */
export async function getCreatorGuides(): Promise<GuideListItem[]> {
  const currentUser = await requireCreator();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("guides")
    .select(
      "id, creator_id, title, slug, short_description, category, price, currency, status, thumbnail_path, pdf_path, created_at, updated_at, published_at, archived_at",
    )
    .eq("creator_id", currentUser.id)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error("Failed to load your guides.");
  }

  return data ?? [];
}

/** Returns null if the guide doesn't exist or doesn't belong to the caller. */
export async function getGuideById(id: string): Promise<Guide | null> {
  const currentUser = await requireCreator();
  return findOwnedGuide(id, currentUser);
}

export async function updateGuide(
  id: string,
  input: UpdateGuideInput,
): Promise<GuideResult> {
  const currentUser = await requireCreator();
  const existing = await findOwnedGuide(id, currentUser);

  if (!existing) {
    return { success: false, error: "Guide not found." };
  }

  const fieldErrors = validateGuideFields(input);
  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("guides")
    .update({
      ...(input.title !== undefined && { title: input.title.trim() }),
      ...(input.shortDescription !== undefined && {
        short_description: input.shortDescription.trim() || null,
      }),
      ...(input.description !== undefined && {
        description: input.description.trim() || null,
      }),
      ...(input.category !== undefined && { category: input.category }),
      ...(input.price !== undefined && { price: input.price }),
      ...(input.currency !== undefined && { currency: input.currency }),
    })
    .eq("id", id)
    .eq("creator_id", currentUser.id)
    .select()
    .single();

  if (error) {
    return { success: false, error: "Could not save guide changes. Please try again." };
  }

  return { success: true, guide: data };
}

export async function publishGuide(id: string): Promise<GuideResult> {
  const currentUser = await requireCreator();
  const existing = await findOwnedGuide(id, currentUser);

  if (!existing) {
    return { success: false, error: "Guide not found." };
  }

  if (existing.admin_suspended) {
    return {
      success: false,
      error: "This guide cannot be published while it is under admin review.",
    };
  }

  if (existing.status === "published") {
    return { success: false, error: "This guide is already published." };
  }

  if (existing.status !== "draft") {
    return {
      success: false,
      error: "Only draft guides can be published. Restore an archived guide to draft first.",
    };
  }

  const blockers = getPublishBlockers(existing);
  if (blockers.length > 0) {
    return {
      success: false,
      error: `This guide needs ${formatBlockerList(blockers)} before it can be published.`,
    };
  }

  if (!assertGuidePdfPath(existing.pdf_path, currentUser.id, id)) {
    return {
      success: false,
      error: "This guide needs a valid PDF belonging to your account before it can be published.",
    };
  }

  if (
    !existing.thumbnail_path ||
    !isPathOwnedBy(existing.thumbnail_path, currentUser.id, id)
  ) {
    return {
      success: false,
      error: "This guide needs a valid thumbnail belonging to your account before it can be published.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("guides")
    .update({
      status: "published",
      published_at: new Date().toISOString(),
      archived_at: null,
    })
    .eq("id", id)
    .eq("creator_id", currentUser.id)
    .eq("status", "draft")
    .select()
    .single();

  if (error) {
    return {
      success: false,
      error: "Could not publish this guide. Please try again.",
    };
  }

  return { success: true, guide: data };
}

export async function archiveGuide(id: string): Promise<GuideResult> {
  const currentUser = await requireCreator();
  const existing = await findOwnedGuide(id, currentUser);

  if (!existing) {
    return { success: false, error: "Guide not found." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("guides")
    .update({ status: "archived", archived_at: new Date().toISOString() })
    .eq("id", id)
    .eq("creator_id", currentUser.id)
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, guide: data };
}

export type AttachGuideFilesInput = { pdfPath?: string; thumbnailPath?: string };

export type AttachGuideFilesResult =
  | {
      success: true;
      guide: Guide;
      /** Previous path for whichever fields were replaced, so the caller can
       * delete the old Storage object once the new one is safely saved. */
      previousPdfPath: string | null;
      previousThumbnailPath: string | null;
    }
  | { success: false; error: string };

/**
 * Saves Storage paths onto a guide the caller owns. Used both by the initial
 * upload flow (setting pdf_path/thumbnail_path for the first time) and by
 * file replacement on the edit page (only the field(s) being replaced are
 * passed). Paths are re-validated against the caller's own id and the
 * guide's id — the client can never make this write a path into another
 * creator's folder, even though Storage RLS already prevents it from
 * uploading one in the first place.
 */
export async function attachGuideFiles(
  id: string,
  paths: AttachGuideFilesInput,
): Promise<AttachGuideFilesResult> {
  const currentUser = await requireCreator();
  const existing = await findOwnedGuide(id, currentUser);

  if (!existing) {
    return { success: false, error: "Guide not found." };
  }

  if (paths.pdfPath !== undefined && !isPathOwnedBy(paths.pdfPath, currentUser.id, id)) {
    return { success: false, error: "Invalid file path." };
  }
  if (
    paths.thumbnailPath !== undefined &&
    !isPathOwnedBy(paths.thumbnailPath, currentUser.id, id)
  ) {
    return { success: false, error: "Invalid file path." };
  }

  const updates: { pdf_path?: string; thumbnail_path?: string } = {};
  if (paths.pdfPath !== undefined) updates.pdf_path = paths.pdfPath;
  if (paths.thumbnailPath !== undefined) updates.thumbnail_path = paths.thumbnailPath;

  if (Object.keys(updates).length === 0) {
    return {
      success: true,
      guide: existing,
      previousPdfPath: null,
      previousThumbnailPath: null,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("guides")
    .update(updates)
    .eq("id", id)
    .eq("creator_id", currentUser.id)
    .select()
    .single();

  if (error) {
    return { success: false, error: "Could not save uploaded files. Please try again." };
  }

  return {
    success: true,
    guide: data,
    previousPdfPath: paths.pdfPath !== undefined ? existing.pdf_path : null,
    previousThumbnailPath: paths.thumbnailPath !== undefined ? existing.thumbnail_path : null,
  };
}

/**
 * Batch creator-id -> public display name lookup, backed by the
 * `public_creator_profiles` view (never the `profiles` table directly —
 * RLS on `profiles` only allows reading your own row, so this is the one
 * sanctioned path for the marketplace to show *other* creators' names).
 * Always a single query, however many guides are being rendered, so
 * marketplace grids never do N+1 creator lookups.
 */
export async function getCreatorDisplayNames(
  creatorIds: string[],
): Promise<Record<string, string>> {
  const uniqueIds = Array.from(new Set(creatorIds));
  if (uniqueIds.length === 0) return {};

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("public_creator_profiles")
    .select("id, display_name")
    .in("id", uniqueIds);

  if (error || !data) return {};

  const names: Record<string, string> = {};
  for (const row of data) {
    if (row.id) names[row.id] = row.display_name?.trim() || "Creator";
  }
  return names;
}

/**
 * Public marketplace data-access. Deliberately does NOT call
 * `requireCreator()` — this is the read path anonymous shoppers and
 * `/browse` use, so it must work for signed-out visitors.
 *
 * Reads only from `marketplace_guides` (excludes pdf_path and privileged
 * fields at the database layer). Never queries the underlying `guides`
 * table for public catalogue data.
 */
export async function getPublishedGuides(
  filters: MarketplaceFilters = {},
): Promise<MarketplacePage> {
  const supabase = await createClient();

  const page = Math.max(1, Math.trunc(filters.page ?? 1) || 1);
  const perPage = Math.min(
    MARKETPLACE_MAX_PAGE_SIZE,
    Math.max(1, Math.trunc(filters.perPage ?? MARKETPLACE_DEFAULT_PAGE_SIZE) || MARKETPLACE_DEFAULT_PAGE_SIZE),
  );
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  const search = filters.search?.trim();

  let matchingCreatorIds: string[] = [];
  if (search) {
    const { data } = await supabase
      .from("public_creator_profiles")
      .select("id")
      .ilike("display_name", `%${escapeFilterValue(search)}%`);
    matchingCreatorIds = (data ?? [])
      .map((row) => row.id)
      .filter((id): id is string => Boolean(id));
  }

  function applyCommonFilters<
    T extends {
      eq: (column: string, value: string) => T;
      or: (filters: string) => T;
      order: (
        column: string,
        options?: { ascending?: boolean; nullsFirst?: boolean },
      ) => T;
    },
  >(query: T): T {
    let next = query;
    if (filters.category && filters.category !== "All") {
      next = next.eq("category", filters.category);
    }

    if (search) {
      const term = escapeFilterValue(search);
      const clauses = [
        `title.ilike.%${term}%`,
        `short_description.ilike.%${term}%`,
        `description.ilike.%${term}%`,
        `category.ilike.%${term}%`,
      ];
      if (matchingCreatorIds.length > 0) {
        clauses.push(`creator_id.in.(${matchingCreatorIds.join(",")})`);
      }
      next = next.or(clauses.join(","));
    }

    switch (filters.sort) {
      case "price-low-high":
        next = next.order("price", { ascending: true, nullsFirst: true });
        break;
      case "price-high-low":
        next = next.order("price", { ascending: false, nullsFirst: false });
        break;
      case "title-az":
        next = next.order("title", { ascending: true });
        break;
      case "newest":
      default:
        next = next.order("published_at", { ascending: false });
    }

    return next;
  }

  const viewQuery = applyCommonFilters(
    supabase
      .from("marketplace_guides")
      .select(PUBLIC_GUIDE_COLUMNS, { count: "exact" }),
  );
  const result = await viewQuery.range(from, to);

  if (result.error) {
    throw new Error("Failed to load published guides.");
  }

  const guides = (result.data ?? []) as PublicGuideRow[];
  const count = result.count;
  const creatorNames = await getCreatorDisplayNames(guides.map((g) => g.creator_id));
  const total = count ?? guides.length;

  return {
    guides,
    creatorNames,
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

/** Public single-guide lookup by slug — powers the `/guides/[slug]` page.
 * Never selects `pdf_path`. Reads only `marketplace_guides`. */
export async function getPublishedGuideBySlug(
  slug: string,
): Promise<PublicGuideDetailRow | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("marketplace_guides")
    .select(PUBLIC_GUIDE_DETAIL_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data as PublicGuideDetailRow;
}

/** Other published guides in the same category, for the product page's
 * "Related Guides" section. Purely category-based for now — no recommender
 * system — and returns nothing (rather than unrelated guides) when the
 * guide has no category, so the section can be safely hidden. */
export async function getRelatedPublishedGuides(
  category: string | null,
  excludeGuideId: string,
  limit = 4,
): Promise<{ guides: PublicGuideRow[]; creatorNames: Record<string, string> }> {
  if (!category) return { guides: [], creatorNames: {} };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("marketplace_guides")
    .select(PUBLIC_GUIDE_COLUMNS)
    .eq("category", category)
    .neq("id", excludeGuideId)
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error) {
    return { guides: [], creatorNames: {} };
  }

  const rows = (data ?? []) as PublicGuideRow[];
  const creatorNames = await getCreatorDisplayNames(rows.map((g) => g.creator_id));
  return { guides: rows, creatorNames };
}

/** Restored guides always land back in draft so they get a fresh publish review. */
export async function restoreGuide(id: string): Promise<GuideResult> {
  const currentUser = await requireCreator();
  const existing = await findOwnedGuide(id, currentUser);

  if (!existing) {
    return { success: false, error: "Guide not found." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("guides")
    .update({ status: "draft", archived_at: null })
    .eq("id", id)
    .eq("creator_id", currentUser.id)
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, guide: data };
}
