import { createClient } from "@/lib/supabase/server";
import { requireAffiliate } from "@/lib/profile";
import type { Json } from "@/types/supabase";

export type AffiliateEarningsSummary = {
  currency: string;
  clicks: number;
  conversions: number;
  conversionRate: number;
  grossSalesReferredCents: number;
  pendingCommissionCents: number;
  availableCommissionCents: number;
  paidCommissionCents: number;
  totalCommissionCents: number;
};

type EarningsRpc = {
  clicks?: number;
  conversions?: number;
  gross_sales_referred_cents?: number;
  pending_commission_cents?: number;
  available_commission_cents?: number;
  paid_commission_cents?: number;
  total_commission_cents?: number;
  currency?: string;
};

export async function getAffiliateEarningsSummary(): Promise<AffiliateEarningsSummary> {
  await requireAffiliate();
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("get_my_affiliate_earnings");
  if (error) {
    throw new Error("Failed to load affiliate earnings.");
  }

  const payload = parseJsonObject(data);
  const clicks = Number(payload.clicks ?? 0);
  const conversions = Number(payload.conversions ?? 0);
  const conversionRate =
    clicks > 0 ? Math.round((conversions / clicks) * 10000) / 100 : 0;

  return {
    currency: String(payload.currency ?? "NZD"),
    clicks,
    conversions,
    conversionRate,
    grossSalesReferredCents: Number(payload.gross_sales_referred_cents ?? 0),
    pendingCommissionCents: Number(payload.pending_commission_cents ?? 0),
    availableCommissionCents: Number(payload.available_commission_cents ?? 0),
    paidCommissionCents: Number(payload.paid_commission_cents ?? 0),
    totalCommissionCents: Number(payload.total_commission_cents ?? 0),
  };
}

function parseJsonObject(data: Json): EarningsRpc {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return {};
  }
  return data as EarningsRpc;
}
