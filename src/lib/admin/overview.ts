import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "./requireAdmin";

export type AdminOverviewMetrics = {
  totalUsers: number;
  activeCreators: number;
  publishedGuides: number;
  totalOrders: number;
  paidOrders: number;
  grossSalesCents: number;
  platformFeesCents: number;
  affiliateCommissionsCents: number;
  creatorEarningsCents: number;
  openReports: number;
  currency: string;
};

export async function getAdminOverviewMetrics(): Promise<AdminOverviewMetrics> {
  await requireAdmin();
  const admin = createAdminClient();

  const [
    users,
    creators,
    guides,
    orders,
    paidOrders,
    ledger,
    reports,
  ] = await Promise.all([
    admin.from("profiles").select("id", { count: "exact", head: true }),
    admin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("creator_enabled", true)
      .eq("creator_status", "active"),
    admin
      .from("guides")
      .select("id", { count: "exact", head: true })
      .eq("status", "published")
      .eq("admin_suspended", false),
    admin.from("orders").select("id", { count: "exact", head: true }),
    admin
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "paid"),
    admin
      .from("financial_ledger")
      .select(
        "gross_amount_cents, platform_fee_cents, affiliate_commission_cents, creator_amount_cents, currency, entry_type",
      )
      .eq("entry_type", "sale"),
    admin
      .from("reports")
      .select("id", { count: "exact", head: true })
      .in("status", ["open", "reviewing"]),
  ]);

  let gross = 0;
  let platform = 0;
  let affiliate = 0;
  let creator = 0;
  let currency = "NZD";

  for (const row of ledger.data ?? []) {
    gross += row.gross_amount_cents ?? 0;
    platform += row.platform_fee_cents ?? 0;
    affiliate += row.affiliate_commission_cents ?? 0;
    creator += row.creator_amount_cents ?? 0;
    if (row.currency) currency = row.currency;
  }

  return {
    totalUsers: users.count ?? 0,
    activeCreators: creators.count ?? 0,
    publishedGuides: guides.count ?? 0,
    totalOrders: orders.count ?? 0,
    paidOrders: paidOrders.count ?? 0,
    grossSalesCents: gross,
    platformFeesCents: platform,
    affiliateCommissionsCents: affiliate,
    creatorEarningsCents: creator,
    openReports: reports.count ?? 0,
    currency,
  };
}
