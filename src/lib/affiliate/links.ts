import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { requireAffiliate } from "@/lib/profile";
import {
  buildAffiliateGuideUrl,
  generateAffiliateCode,
} from "./codes";
import { resolveGuideCommissionBps } from "./config";
import { SITE_URL } from "@/lib/branding";
import { loadPublicGuideSummariesByIds } from "@/lib/guides/publicCatalog";

export type AffiliateLinkListItem = {
  id: string;
  code: string;
  active: boolean;
  createdAt: string;
  guide: {
    id: string;
    title: string;
    slug: string | null;
    price: number | null;
    currency: string;
    thumbnailPath: string | null;
    affiliateEnabled: boolean;
    status: string;
  } | null;
  commissionBps: number;
  relativeUrl: string | null;
  absoluteUrl: string | null;
  clicks: number;
  conversions: number;
  earningsCents: number;
};

async function loadPromotableGuideForAffiliate(guideId: string): Promise<{
  id: string;
  slug: string | null;
  status: string;
  affiliate_enabled: boolean;
  creator_id: string;
  admin_suspended: boolean;
} | null> {
  if (!isAdminClientConfigured()) return null;
  const admin = createAdminClient();
  const { data } = await admin
    .from("guides")
    .select("id, slug, status, affiliate_enabled, creator_id, admin_suspended")
    .eq("id", guideId)
    .eq("status", "published")
    .eq("affiliate_enabled", true)
    .eq("admin_suspended", false)
    .maybeSingle();
  return data;
}

export async function getOrCreateAffiliateLink(
  guideId: string,
): Promise<
  | { success: true; linkId: string; code: string; url: string }
  | { success: false; error: string }
> {
  const currentUser = await requireAffiliate();
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("affiliate_links")
    .select("id, code, guide_id")
    .eq("affiliate_id", currentUser.id)
    .eq("guide_id", guideId)
    .maybeSingle();

  if (existing) {
    const guide = await loadPromotableGuideForAffiliate(guideId);

    if (
      !guide ||
      guide.status !== "published" ||
      !guide.affiliate_enabled ||
      guide.admin_suspended
    ) {
      return {
        success: false,
        error: "This guide is not available for affiliate promotion.",
      };
    }
    if (!guide.slug) {
      return { success: false, error: "This guide is missing a public URL." };
    }
    const relative = buildAffiliateGuideUrl(guide.slug, existing.code);
    return {
      success: true,
      linkId: existing.id,
      code: existing.code,
      url: `${SITE_URL}${relative}`,
    };
  }

  const guide = await loadPromotableGuideForAffiliate(guideId);

  if (!guide?.slug) {
    return {
      success: false,
      error: "This guide is not available for affiliate promotion.",
    };
  }

  if (guide.creator_id === currentUser.id) {
    return {
      success: false,
      error: "You cannot create an affiliate link for your own guide.",
    };
  }

  let lastError = "Could not create affiliate link.";
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = generateAffiliateCode(12);
    const { data: created, error } = await supabase
      .from("affiliate_links")
      .insert({
        affiliate_id: currentUser.id,
        guide_id: guideId,
        code,
        active: true,
      })
      .select("id, code")
      .single();

    if (!error && created) {
      const relative = buildAffiliateGuideUrl(guide.slug, created.code);
      return {
        success: true,
        linkId: created.id,
        code: created.code,
        url: `${SITE_URL}${relative}`,
      };
    }
    lastError = "Could not create affiliate link.";
  }

  return { success: false, error: lastError };
}

export async function getAffiliateLinksForCurrentUser(): Promise<
  AffiliateLinkListItem[]
> {
  const currentUser = await requireAffiliate();
  const supabase = await createClient();

  const { data: links, error } = await supabase
    .from("affiliate_links")
    .select(
      `
      id,
      code,
      active,
      created_at,
      guide_id
    `,
    )
    .eq("affiliate_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Failed to load affiliate links.");
  }

  const guideMap = await loadPublicGuideSummariesByIds(
    (links ?? []).map((l) => l.guide_id),
  );

  const linkIds = (links ?? []).map((l) => l.id);

  const clickCounts = new Map<string, number>();
  const conversionCounts = new Map<string, number>();
  const earningsCents = new Map<string, number>();

  if (linkIds.length > 0) {
    const { data: clicks } = await supabase
      .from("affiliate_clicks")
      .select("affiliate_link_id")
      .eq("affiliate_id", currentUser.id)
      .in("affiliate_link_id", linkIds);

    for (const row of clicks ?? []) {
      clickCounts.set(
        row.affiliate_link_id,
        (clickCounts.get(row.affiliate_link_id) ?? 0) + 1,
      );
    }

    const { data: stats } = await supabase.rpc("get_my_affiliate_link_stats");
    for (const row of stats ?? []) {
      if (!row.affiliate_link_id) continue;
      conversionCounts.set(row.affiliate_link_id, Number(row.conversions ?? 0));
      earningsCents.set(row.affiliate_link_id, Number(row.earnings_cents ?? 0));
    }
  }

  return (links ?? []).map((row) => {
    const guide = guideMap.get(row.guide_id) ?? null;
    const commissionBps = guide
      ? resolveGuideCommissionBps(guide.affiliate_commission_bps)
      : 0;
    const relative =
      guide?.slug != null
        ? buildAffiliateGuideUrl(guide.slug, row.code)
        : null;

    return {
      id: row.id,
      code: row.code,
      active: row.active,
      createdAt: row.created_at,
      guide: guide
        ? {
            id: guide.id,
            title: guide.title,
            slug: guide.slug,
            price: guide.price,
            currency: guide.currency,
            thumbnailPath: guide.thumbnail_path,
            affiliateEnabled: guide.affiliate_enabled,
            status: guide.status,
          }
        : null,
      commissionBps,
      relativeUrl: relative,
      absoluteUrl: relative ? `${SITE_URL}${relative}` : null,
      clicks: clickCounts.get(row.id) ?? 0,
      conversions: conversionCounts.get(row.id) ?? 0,
      earningsCents: earningsCents.get(row.id) ?? 0,
    };
  });
}
