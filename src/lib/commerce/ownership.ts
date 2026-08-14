import { createClient } from "@/lib/supabase/server";
import { ORDER_STATUS } from "./orderStatus";

/** True when the authenticated user has a purchase row for this guide. */
export async function currentUserOwnsGuide(guideId: string): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return false;

  const { data, error } = await supabase
    .from("purchases")
    .select("id")
    .eq("buyer_id", user.id)
    .eq("guide_id", guideId)
    .maybeSingle();

  if (error) {
    return false;
  }

  return Boolean(data);
}

/**
 * Ownership for download access: purchase exists and linked order is paid
 * (or refunded — access not revoked until a future refund policy says so).
 */
export async function currentUserCanDownloadGuide(
  guideId: string,
): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return false;

  const { data, error } = await supabase
    .from("purchases")
    .select("id, order:orders!inner(status)")
    .eq("buyer_id", user.id)
    .eq("guide_id", guideId)
    .maybeSingle();

  if (error || !data) return false;

  const orderRaw = data.order as
    | { status: string }
    | { status: string }[]
    | null;
  const order = Array.isArray(orderRaw) ? orderRaw[0] : orderRaw;
  const status = order?.status;

  return status === ORDER_STATUS.PAID || status === ORDER_STATUS.REFUNDED;
}
