import { getPublishedGuideBySlug, getCreatorDisplayNames } from "@/lib/guides/service";
import { majorUnitsToCents, normalizeCurrency } from "@/lib/commerce/money";
import { getGuideThumbnailPublicUrl } from "@/lib/storage/service";
import type { PublicGuideDetailRow } from "@/lib/guides/types";

export type CheckoutReview =
  | {
      ok: true;
      guide: PublicGuideDetailRow;
      creatorName: string;
      thumbnailUrl: string | null;
      /** Integer cents derived server-side from marketplace catalogue price. */
      unitPriceCents: number;
      currency: string;
      totalCents: number;
    }
  | {
      ok: false;
      code: "not_found" | "invalid_price";
      message: string;
    };

/**
 * Builds a read-only checkout review from `marketplace_guides` only.
 * Never trusts client-supplied price/currency. Never creates orders,
 * purchases, or Stripe objects.
 */
export async function loadCheckoutReviewBySlug(
  slug: string,
): Promise<CheckoutReview> {
  const trimmed = slug.trim();
  if (!trimmed) {
    return {
      ok: false,
      code: "not_found",
      message: "This guide is not available for checkout.",
    };
  }

  const guide = await getPublishedGuideBySlug(trimmed);
  if (!guide) {
    return {
      ok: false,
      code: "not_found",
      message: "This guide is not available for checkout.",
    };
  }

  if (guide.price === null || guide.price < 0) {
    return {
      ok: false,
      code: "invalid_price",
      message: "This guide does not have a valid purchase price yet.",
    };
  }

  let unitPriceCents: number;
  try {
    unitPriceCents = majorUnitsToCents(guide.price);
  } catch {
    return {
      ok: false,
      code: "invalid_price",
      message: "This guide does not have a valid purchase price yet.",
    };
  }

  const currency = normalizeCurrency(guide.currency);
  const names = await getCreatorDisplayNames([guide.creator_id]);

  return {
    ok: true,
    guide,
    creatorName: names[guide.creator_id] ?? "Creator",
    thumbnailUrl: getGuideThumbnailPublicUrl(guide.thumbnail_path),
    unitPriceCents,
    currency,
    totalCents: unitPriceCents,
  };
}
