import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";

/**
 * Safe catalogue columns matching live `marketplace_guides`.
 * Never includes pdf_path, affiliate_commission_bps, or admin_suspended.
 */
export const PUBLIC_GUIDE_COLUMNS =
  "id, creator_id, title, slug, short_description, category, price, currency, status, thumbnail_path, published_at, created_at";

export const PUBLIC_GUIDE_DETAIL_COLUMNS = `${PUBLIC_GUIDE_COLUMNS}, description`;

export type PublicGuideSummary = {
  id: string;
  creator_id: string;
  title: string;
  slug: string | null;
  short_description: string | null;
  category: string | null;
  price: number | null;
  currency: string;
  status: string;
  thumbnail_path: string | null;
  affiliate_enabled: boolean;
  affiliate_commission_bps: number | null;
};

/**
 * Loads public guide card fields by id for account surfaces (purchases,
 * saved, affiliate links). Uses service role only after the caller has
 * already authorized access to those guide ids. Never returns pdf_path.
 */
export async function loadPublicGuideSummariesByIds(
  guideIds: string[],
): Promise<Map<string, PublicGuideSummary>> {
  const unique = Array.from(new Set(guideIds.filter(Boolean)));
  const map = new Map<string, PublicGuideSummary>();

  if (unique.length === 0 || !isAdminClientConfigured()) {
    return map;
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from("guides")
    .select(
      "id, creator_id, title, slug, short_description, category, price, currency, status, thumbnail_path, affiliate_enabled, affiliate_commission_bps",
    )
    .in("id", unique);

  for (const row of data ?? []) {
    map.set(row.id, row);
  }

  return map;
}
