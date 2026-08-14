import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { requireAffiliate } from "@/lib/profile";
import { getGuideThumbnailPublicUrl } from "@/lib/storage/service";
import { resolveGuideCommissionBps } from "./config";

export type PromotableGuide = {
  id: string;
  title: string;
  slug: string | null;
  shortDescription: string | null;
  price: number | null;
  currency: string;
  coverImageUrl: string | null;
  commissionBps: number;
  creatorName: string;
};

type PromotableGuideRow = {
  id: string;
  title: string;
  slug: string | null;
  short_description: string | null;
  price: number | null;
  currency: string;
  thumbnail_path: string | null;
  affiliate_commission_bps: number | null;
  creator_id: string;
};

/**
 * Published guides with affiliate promotion enabled.
 * Uses service-role after `requireAffiliate()` because affiliate flags are not
 * on `marketplace_guides` (by design — marketplace stays free of commission fields).
 * Never returns pdf_path.
 */
export async function getPromotableGuides(): Promise<PromotableGuide[]> {
  await requireAffiliate();

  if (!isAdminClientConfigured()) {
    throw new Error("Failed to load promotable guides.");
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("guides")
    .select(
      "id, title, slug, short_description, price, currency, thumbnail_path, affiliate_commission_bps, creator_id",
    )
    .eq("status", "published")
    .eq("affiliate_enabled", true)
    .eq("admin_suspended", false)
    .order("published_at", { ascending: false });

  if (error) {
    throw new Error("Failed to load promotable guides.");
  }

  const rows: PromotableGuideRow[] = (data ?? []).flatMap((row) => {
    if (!row.id || !row.title || !row.currency || !row.creator_id) return [];
    return [row];
  });

  const creatorIds = Array.from(
    new Set(rows.map((g) => g.creator_id).filter(Boolean)),
  );

  const supabase = await createClient();
  const nameMap: Record<string, string> = {};
  if (creatorIds.length > 0) {
    const { data: creators } = await supabase
      .from("public_creator_profiles")
      .select("id, display_name")
      .in("id", creatorIds);
    for (const row of creators ?? []) {
      if (row.id) {
        nameMap[row.id] = row.display_name?.trim() || "Creator";
      }
    }
  }

  return rows.map((guide) => ({
    id: guide.id,
    title: guide.title,
    slug: guide.slug,
    shortDescription: guide.short_description,
    price: guide.price,
    currency: guide.currency,
    coverImageUrl: getGuideThumbnailPublicUrl(guide.thumbnail_path),
    commissionBps: resolveGuideCommissionBps(guide.affiliate_commission_bps),
    creatorName: nameMap[guide.creator_id] ?? "Creator",
  }));
}
