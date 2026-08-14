import { NextResponse } from "next/server";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import {
  AFFILIATE_REF_AT_COOKIE,
  AFFILIATE_REF_COOKIE,
  isValidAffiliateCodeFormat,
} from "@/lib/affiliate/codes";
import { getAffiliateAttributionDays } from "@/lib/affiliate/config";

export const runtime = "nodejs";

/**
 * POST /api/affiliate/track
 * Body: { code }. Validates, records click, sets httpOnly referral cookies.
 */
export async function POST(request: Request) {
  let code = "";
  try {
    const body = (await request.json()) as { code?: unknown };
    code = typeof body.code === "string" ? body.code.trim() : "";
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (!isValidAffiliateCodeFormat(code)) {
    return NextResponse.json({ ok: true, recorded: false });
  }

  if (!isAdminClientConfigured()) {
    return NextResponse.json({ ok: true, recorded: false });
  }

  try {
    const admin = createAdminClient();
    const { data: link } = await admin
      .from("affiliate_links")
      .select(
        "id, affiliate_id, guide_id, code, active, guide:guides!inner(status, affiliate_enabled, admin_suspended)",
      )
      .eq("code", code)
      .eq("active", true)
      .maybeSingle();

    if (!link) {
      return NextResponse.json({ ok: true, recorded: false });
    }

    const guideRaw = link.guide as
      | { status: string; affiliate_enabled: boolean; admin_suspended: boolean }
      | { status: string; affiliate_enabled: boolean; admin_suspended: boolean }[]
      | null;
    const guide = Array.isArray(guideRaw) ? guideRaw[0] : guideRaw;
    if (
      !guide ||
      guide.status !== "published" ||
      !guide.affiliate_enabled ||
      guide.admin_suspended
    ) {
      return NextResponse.json({ ok: true, recorded: false });
    }

    await admin.from("affiliate_clicks").insert({
      affiliate_link_id: link.id,
      affiliate_id: link.affiliate_id,
      guide_id: link.guide_id,
    });

    const response = NextResponse.json({ ok: true, recorded: true });
    const maxAge = getAffiliateAttributionDays() * 24 * 60 * 60;
    const now = new Date().toISOString();
    response.cookies.set(AFFILIATE_REF_COOKIE, link.code, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge,
    });
    response.cookies.set(AFFILIATE_REF_AT_COOKIE, now, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge,
    });
    return response;
  } catch {
    return NextResponse.json({ ok: true, recorded: false });
  }
}
