import type { Tables } from "@/types/supabase";

/** A guide row exactly as stored in Supabase (see supabase/migrations). */
export type Guide = Tables<"guides">;

export type GuideStatus = Guide["status"];

/**
 * Fields needed by list views (dashboard "My Guides" tables). Deliberately
 * omits `description`, which can be large and isn't rendered in a table row.
 */
export type GuideListItem = Pick<
  Guide,
  | "id"
  | "creator_id"
  | "title"
  | "slug"
  | "short_description"
  | "category"
  | "price"
  | "currency"
  | "status"
  | "thumbnail_path"
  | "pdf_path"
  | "created_at"
  | "updated_at"
  | "published_at"
  | "archived_at"
>;

export const GUIDE_STATUSES: GuideStatus[] = ["draft", "published", "archived"];

/** Small, curated list surfaced in currency selects. The DB accepts any
 * well-formed 3-letter ISO code (see `guides_currency_format` constraint). */
export const SUPPORTED_CURRENCIES = [
  { value: "USD", label: "USD — US Dollar" },
  { value: "NZD", label: "NZD — New Zealand Dollar" },
  { value: "AUD", label: "AUD — Australian Dollar" },
  { value: "GBP", label: "GBP — British Pound" },
  { value: "EUR", label: "EUR — Euro" },
] as const;

export type CreateGuideInput = {
  title: string;
  shortDescription: string;
  description: string;
  category: string;
  price: number | null;
  currency: string;
};

export type UpdateGuideInput = Partial<CreateGuideInput>;

export type GuideFieldErrors = Partial<Record<keyof CreateGuideInput, string>>;

export type GuideResult =
  | { success: true; guide: Guide }
  | { success: false; error: string; fieldErrors?: GuideFieldErrors };

/**
 * Columns safe to hand to anonymous marketplace visitors for a guide card.
 * Matches live `marketplace_guides` — excludes `pdf_path`,
 * `affiliate_commission_bps`, and `admin_suspended`. `creator_id` is kept
 * only so the service can resolve a display name; UI should use that name.
 */
export type PublicGuideRow = Pick<
  Guide,
  | "id"
  | "creator_id"
  | "title"
  | "slug"
  | "short_description"
  | "category"
  | "price"
  | "currency"
  | "status"
  | "thumbnail_path"
  | "published_at"
  | "created_at"
>;

/** Same as `PublicGuideRow`, plus the full description for the product page. */
export type PublicGuideDetailRow = PublicGuideRow & Pick<Guide, "description">;

export type MarketplaceSort =
  | "newest"
  | "price-low-high"
  | "price-high-low"
  | "title-az";

/**
 * The single, reusable shape every marketplace query goes through —
 * `/browse` passes this straight from its URL search params rather than
 * scattering ad-hoc search/category/sort logic across components. Ready for
 * future filters (price range, creator, language, rating, format) to be
 * added here without touching every call site.
 */
export type MarketplaceFilters = {
  search?: string;
  /** `undefined`/`"All"` means no category filter. */
  category?: string | null;
  sort?: MarketplaceSort;
  page?: number;
  perPage?: number;
};

export type MarketplacePage = {
  guides: PublicGuideRow[];
  /** creator_id -> public display name, batched in one query (no N+1). */
  creatorNames: Record<string, string>;
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
};
