import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/profile";
import { getGuideThumbnailPublicUrl } from "@/lib/storage/service";
import { ORDER_STATUS, type OrderStatus } from "@/lib/commerce/orderStatus";
import { centsToMajorUnits } from "@/lib/commerce/money";
import { loadPublicGuideSummariesByIds } from "@/lib/guides/publicCatalog";

/**
 * Purchase history from confirmed `purchases` rows (paid access), not the
 * legacy `sales` table and never fake data.
 */
export type PurchaseListItem = {
  id: string;
  purchasedAt: string | null;
  /** Major units for display helpers that expect catalogue-style amounts. */
  amount: number | null;
  amountCents: number | null;
  currency: string;
  status: OrderStatus | null;
  canDownload: boolean;
  guide: {
    id: string;
    title: string;
    slug: string | null;
    category: string | null;
    currency: string;
    coverImageUrl: string | null;
  } | null;
};

export async function getPurchasesForCurrentUser(): Promise<PurchaseListItem[]> {
  const currentUser = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("purchases")
    .select(
      `
      id,
      created_at,
      guide_id,
      order:orders!inner(id, status, total_cents, currency),
      order_item:order_items(unit_price_cents, currency)
    `,
    )
    .eq("buyer_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Failed to load purchases.");
  }

  const rows = data ?? [];
  const guides = await loadPublicGuideSummariesByIds(
    rows.map((row) => row.guide_id),
  );

  return rows.map((row) => {
    const orderRaw = row.order as
      | {
          id: string;
          status: OrderStatus;
          total_cents: number;
          currency: string;
        }
      | {
          id: string;
          status: OrderStatus;
          total_cents: number;
          currency: string;
        }[]
      | null;

    const itemRaw = row.order_item as
      | { unit_price_cents: number; currency: string }
      | { unit_price_cents: number; currency: string }[]
      | null;

    const order = Array.isArray(orderRaw) ? orderRaw[0] : orderRaw;
    const item = Array.isArray(itemRaw) ? itemRaw[0] : itemRaw;
    const guide = guides.get(row.guide_id) ?? null;

    const amountCents = item?.unit_price_cents ?? order?.total_cents ?? null;
    const currency = item?.currency ?? order?.currency ?? guide?.currency ?? "USD";
    const status = order?.status ?? null;
    const canDownload =
      status === ORDER_STATUS.PAID || status === ORDER_STATUS.REFUNDED;

    return {
      id: row.id,
      purchasedAt: row.created_at,
      amount: amountCents === null ? null : centsToMajorUnits(amountCents),
      amountCents,
      currency,
      status,
      canDownload,
      guide: guide
        ? {
            id: guide.id,
            title: guide.title,
            slug: guide.slug,
            category: guide.category,
            currency: guide.currency,
            coverImageUrl: getGuideThumbnailPublicUrl(guide.thumbnail_path),
          }
        : null,
    };
  });
}
