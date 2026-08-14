import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { createGuideDownloadUrl } from "@/lib/storage/service";
import { assertGuidePdfPath } from "@/lib/storage/paths";
import { ORDER_STATUS } from "@/lib/commerce/orderStatus";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/guides/[id]/download
 * Auth + purchase + paid order required. PDF stays private; short-lived signed URL
 * is created with the service role after authorization AND path integrity checks.
 */
export async function GET(_request: Request, context: RouteContext) {
  const { id: guideId } = await context.params;

  if (!guideId) {
    return NextResponse.json({ error: "Guide not found." }, { status: 404 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Sign in to download this guide." },
      { status: 401 },
    );
  }

  const { data: purchase, error: purchaseError } = await supabase
    .from("purchases")
    .select("id, order:orders!inner(status)")
    .eq("buyer_id", user.id)
    .eq("guide_id", guideId)
    .maybeSingle();

  if (purchaseError || !purchase) {
    return NextResponse.json(
      { error: "You do not have access to this guide." },
      { status: 403 },
    );
  }

  const orderRaw = purchase.order as
    | { status: string }
    | { status: string }[]
    | null;
  const order = Array.isArray(orderRaw) ? orderRaw[0] : orderRaw;
  const status = order?.status;

  if (status !== ORDER_STATUS.PAID && status !== ORDER_STATUS.REFUNDED) {
    return NextResponse.json(
      { error: "Purchase is not available for download yet." },
      { status: 403 },
    );
  }

  if (!isAdminClientConfigured()) {
    return NextResponse.json(
      { error: "Downloads are temporarily unavailable." },
      { status: 503 },
    );
  }

  const admin = createAdminClient();
  const { data: guide, error: guideError } = await admin
    .from("guides")
    .select("id, creator_id, pdf_path")
    .eq("id", guideId)
    .maybeSingle();

  if (guideError || !guide) {
    return NextResponse.json({ error: "Guide not found." }, { status: 404 });
  }

  if (!assertGuidePdfPath(guide.pdf_path, guide.creator_id, guide.id)) {
    return NextResponse.json(
      { error: "This guide file is currently unavailable." },
      { status: 404 },
    );
  }

  const signed = await createGuideDownloadUrl(admin, guide.pdf_path, 120);
  if (!signed.success) {
    return NextResponse.json(
      { error: "Could not create a download link." },
      { status: 500 },
    );
  }

  return NextResponse.redirect(signed.url, 302);
}
