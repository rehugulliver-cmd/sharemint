import { NextResponse } from "next/server";
import {
  createCheckoutSession,
  type CheckoutRequestBody,
} from "@/lib/commerce/checkout";
import { DASHBOARD_PURCHASES_PATH } from "@/lib/routes";

export const runtime = "nodejs";

/**
 * POST /api/checkout
 * Body: { guideId } only. Server determines price, currency, creator, fees.
 */
export async function POST(request: Request) {
  let body: CheckoutRequestBody = {};

  try {
    body = (await request.json()) as CheckoutRequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, code: "invalid_request", message: "Invalid request body." },
      { status: 400 },
    );
  }

  // Strip any client-supplied financial fields before processing.
  const safeBody: CheckoutRequestBody = { guideId: body.guideId };

  const result = await createCheckoutSession(safeBody);

  if (!result.ok) {
    const status =
      result.code === "unauthenticated"
        ? 401
        : result.code === "invalid_request"
          ? 400
          : result.code === "guide_not_found" ||
              result.code === "guide_not_published"
            ? 404
            : result.code === "stripe_unavailable" ||
                result.code === "server_misconfigured"
              ? 503
              : 400;

    return NextResponse.json(result, { status });
  }

  if (result.alreadyOwned) {
    return NextResponse.json(result, { status: 200 });
  }

  if (result.freeGrant) {
    return NextResponse.json(
      {
        ...result,
        redirectUrl: DASHBOARD_PURCHASES_PATH,
      },
      { status: 200 },
    );
  }

  return NextResponse.json(result, { status: 200 });
}
