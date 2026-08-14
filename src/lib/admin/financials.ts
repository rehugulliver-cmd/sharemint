import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "./requireAdmin";

export type AdminFinancialSummary = {
  grossSalesCents: number;
  platformFeesCents: number;
  creatorEarningsCents: number;
  affiliateCommissionsCents: number;
  pendingCents: number;
  availableCents: number;
  paidCents: number;
  currency: string;
  recent: Array<{
    id: string;
    entryType: string;
    status: string;
    grossAmountCents: number;
    platformFeeCents: number;
    affiliateCommissionCents: number;
    creatorAmountCents: number;
    currency: string;
    createdAt: string;
    guideId: string;
  }>;
};

export async function getAdminFinancialSummary(): Promise<AdminFinancialSummary> {
  await requireAdmin();
  const admin = createAdminClient();

  const { data: sales, error } = await admin
    .from("financial_ledger")
    .select(
      "id, entry_type, status, gross_amount_cents, platform_fee_cents, affiliate_commission_cents, creator_amount_cents, currency, created_at, guide_id",
    )
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    throw new Error("Failed to load financial activity.");
  }

  let gross = 0;
  let platform = 0;
  let creator = 0;
  let affiliate = 0;
  let pending = 0;
  let available = 0;
  let paid = 0;
  let currency = "NZD";

  for (const row of sales ?? []) {
    if (row.entry_type !== "sale") continue;
    gross += row.gross_amount_cents;
    platform += row.platform_fee_cents;
    creator += row.creator_amount_cents;
    affiliate += row.affiliate_commission_cents;
    currency = row.currency || currency;
    if (row.status === "pending") pending += row.creator_amount_cents;
    if (row.status === "available") available += row.creator_amount_cents;
    if (row.status === "paid") paid += row.creator_amount_cents;
  }

  return {
    grossSalesCents: gross,
    platformFeesCents: platform,
    creatorEarningsCents: creator,
    affiliateCommissionsCents: affiliate,
    pendingCents: pending,
    availableCents: available,
    paidCents: paid,
    currency,
    recent: (sales ?? []).slice(0, 50).map((row) => ({
      id: row.id,
      entryType: row.entry_type,
      status: row.status,
      grossAmountCents: row.gross_amount_cents,
      platformFeeCents: row.platform_fee_cents,
      affiliateCommissionCents: row.affiliate_commission_cents,
      creatorAmountCents: row.creator_amount_cents,
      currency: row.currency,
      createdAt: row.created_at,
      guideId: row.guide_id,
    })),
  };
}
