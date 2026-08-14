import type { BrowseGuide } from "@/types/browse";
import { getInitials } from "@/lib/utils";
import { getGuideThumbnailPublicUrl } from "@/lib/storage/service";
import type { Guide } from "./types";

/** The minimal set of columns any guide-shaped row needs for card display —
 * lets this mapper accept the full `Guide`, the narrower creator-dashboard
 * `GuideListItem`, or the even narrower public marketplace row. */
type CardSourceGuide = Pick<
  Guide,
  | "id"
  | "slug"
  | "title"
  | "short_description"
  | "category"
  | "price"
  | "currency"
  | "thumbnail_path"
  | "created_at"
> &
  Partial<Pick<Guide, "description" | "affiliate_enabled">>;

const COVER_GRADIENTS = [
  "from-brand-500 via-brand-600 to-teal-400",
  "from-brand-600 via-brand-500 to-lime-400",
  "from-orange-500 via-amber-500 to-yellow-500",
  "from-emerald-500 via-brand-500 to-teal-500",
  "from-cyan-500 via-teal-500 to-emerald-500",
];

/** Deterministic placeholder gradient until real thumbnails are wired up. */
function gradientForGuide(id: string): string {
  const sum = id.split("").reduce((total, char) => total + char.charCodeAt(0), 0);
  return COVER_GRADIENTS[sum % COVER_GRADIENTS.length];
}

/**
 * Maps a raw guide row to the shape the marketplace `GuideCard` expects, so
 * the creator-facing preview reuses the exact same UI buyers will see rather
 * than a bespoke preview component. Fields that depend on sales/reviews data
 * (which don't exist yet for a new guide) default to zero/false.
 */
export function toBrowseGuide(
  guide: CardSourceGuide,
  creatorDisplayName: string,
): BrowseGuide {
  return {
    id: guide.id,
    slug: guide.slug,
    title: guide.title,
    description:
      guide.short_description?.trim() ||
      guide.description?.trim() ||
      "No description yet.",
    author: creatorDisplayName,
    authorInitials: getInitials(creatorDisplayName),
    authorColor: "bg-brand-500",
    price: guide.price ?? 0,
    currency: guide.currency,
    category: guide.category ?? "Uncategorised",
    rating: 0,
    reviewCount: 0,
    coverGradient: gradientForGuide(guide.id),
    coverImageUrl: getGuideThumbnailPublicUrl(guide.thumbnail_path),
    difficulty: "Beginner",
    language: "English",
    creatorVerified: false,
    affiliateAvailable: Boolean(guide.affiliate_enabled),
    isBestseller: false,
    salesCount: 0,
    createdAt: guide.created_at ?? new Date().toISOString(),
  };
}
