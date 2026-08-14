import { cookies } from "next/headers";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import {
  AFFILIATE_REF_AT_COOKIE,
  AFFILIATE_REF_COOKIE,
  isValidAffiliateCodeFormat,
} from "./codes";
import {
  getAffiliateAttributionDays,
  resolveGuideCommissionBps,
} from "./config";
export type ResolvedAffiliateReferral = {
  affiliateId: string;
  affiliateLinkId: string;
  code: string;
  guideId: string;
  commissionBps: number;
  clickedAt: string;
};

/**
 * Captures a referral from ?ref=CODE: validates link, sets first-party cookies,
 * records a click (service role). Invalid codes are ignored safely.
 */
export async function captureAffiliateReferral(
  codeRaw: string | null | undefined,
): Promise<boolean> {
  const code = typeof codeRaw === "string" ? codeRaw.trim() : "";
  if (!code || !isValidAffiliateCodeFormat(code)) {
    return false;
  }

  if (!isAdminClientConfigured()) {
    return false;
  }

  const admin = createAdminClient();
  const { data: link } = await admin
    .from("affiliate_links")
    .select(
      "id, affiliate_id, guide_id, code, active, guide:guides!inner(id, status, affiliate_enabled, admin_suspended, affiliate_commission_bps, creator_id)",
    )
    .eq("code", code)
    .eq("active", true)
    .maybeSingle();

  if (!link) return false;

  const guideRaw = link.guide as
    | {
        id: string;
        status: string;
        affiliate_enabled: boolean;
        admin_suspended: boolean;
        affiliate_commission_bps: number | null;
        creator_id: string;
      }
    | {
        id: string;
        status: string;
        affiliate_enabled: boolean;
        admin_suspended: boolean;
        affiliate_commission_bps: number | null;
        creator_id: string;
      }[]
    | null;
  const guide = Array.isArray(guideRaw) ? guideRaw[0] : guideRaw;
  if (
    !guide ||
    guide.status !== "published" ||
    !guide.affiliate_enabled ||
    guide.admin_suspended
  ) {
    return false;
  }

  const cookieStore = await cookies();
  const now = new Date().toISOString();
  const maxAge = getAffiliateAttributionDays() * 24 * 60 * 60;
  cookieStore.set(AFFILIATE_REF_COOKIE, link.code, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
  cookieStore.set(AFFILIATE_REF_AT_COOKIE, now, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });

  await admin.from("affiliate_clicks").insert({
    affiliate_link_id: link.id,
    affiliate_id: link.affiliate_id,
    guide_id: link.guide_id,
  });

  return true;
}

/**
 * Resolves cookie referral for checkout. Server-only; never trusts client affiliate_id.
 */
export async function resolveReferralForCheckout(input: {
  guideId: string;
  buyerId: string;
  creatorId: string;
}): Promise<ResolvedAffiliateReferral | null> {
  const cookieStore = await cookies();
  const code = cookieStore.get(AFFILIATE_REF_COOKIE)?.value?.trim() ?? "";
  const clickedAt = cookieStore.get(AFFILIATE_REF_AT_COOKIE)?.value?.trim() ?? "";

  if (!code || !isValidAffiliateCodeFormat(code)) {
    return null;
  }

  if (!clickedAt || Number.isNaN(Date.parse(clickedAt))) {
    return null;
  }

  const windowDays = getAffiliateAttributionDays();
  const ageMs = Date.now() - Date.parse(clickedAt);
  if (ageMs < 0 || ageMs > windowDays * 24 * 60 * 60 * 1000) {
    return null;
  }

  if (!isAdminClientConfigured()) {
    return null;
  }

  const admin = createAdminClient();
  const { data: link } = await admin
    .from("affiliate_links")
    .select(
      "id, affiliate_id, guide_id, code, active, guide:guides!inner(id, status, affiliate_enabled, admin_suspended, affiliate_commission_bps, creator_id)",
    )
    .eq("code", code)
    .eq("active", true)
    .maybeSingle();

  if (!link || link.guide_id !== input.guideId) {
    return null;
  }

  const guideRaw = link.guide as
    | {
        id: string;
        status: string;
        affiliate_enabled: boolean;
        admin_suspended: boolean;
        affiliate_commission_bps: number | null;
        creator_id: string;
      }
    | {
        id: string;
        status: string;
        affiliate_enabled: boolean;
        admin_suspended: boolean;
        affiliate_commission_bps: number | null;
        creator_id: string;
      }[]
    | null;
  const guide = Array.isArray(guideRaw) ? guideRaw[0] : guideRaw;
  if (
    !guide ||
    guide.status !== "published" ||
    !guide.affiliate_enabled ||
    guide.admin_suspended
  ) {
    return null;
  }

  // Self-referral / creator-as-affiliate on own guide.
  if (link.affiliate_id === input.buyerId) {
    return null;
  }
  if (link.affiliate_id === input.creatorId) {
    return null;
  }

  const { data: affiliateProfile } = await admin
    .from("profiles")
    .select("id, affiliate_enabled")
    .eq("id", link.affiliate_id)
    .maybeSingle();

  if (!affiliateProfile?.affiliate_enabled) {
    return null;
  }

  let commissionBps = 0;
  try {
    commissionBps = resolveGuideCommissionBps(guide.affiliate_commission_bps);
  } catch {
    return null;
  }

  if (commissionBps <= 0) {
    // Link is valid but configured commission is zero — still attribute for audit,
    // commission amount will be 0.
  }

  return {
    affiliateId: link.affiliate_id,
    affiliateLinkId: link.id,
    code: link.code,
    guideId: link.guide_id,
    commissionBps,
    clickedAt,
  };
}
