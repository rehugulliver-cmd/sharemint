import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "./requireAdmin";
import { ADMIN_PAGE_SIZE } from "./constants";

export type AdminAffiliateListItem = {
  id: string;
  displayName: string;
  email: string | null;
  affiliateEnabled: boolean;
  links: number;
  conversions: number;
  commissionCents: number;
  currency: string;
};

export async function listAdminAffiliates(input: {
  page?: number;
}): Promise<{
  affiliates: AdminAffiliateListItem[];
  total: number;
  page: number;
  totalPages: number;
}> {
  await requireAdmin();
  const admin = createAdminClient();
  const page = Math.max(1, input.page ?? 1);
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  const to = from + ADMIN_PAGE_SIZE - 1;

  const { data, count, error } = await admin
    .from("profiles")
    .select("id, username, email, first_name, last_name, affiliate_enabled", {
      count: "exact",
    })
    .eq("affiliate_enabled", true)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error("Failed to load affiliates.");
  }

  const affiliates = data ?? [];
  const ids = affiliates.map((a) => a.id);
  const linkCounts = new Map<string, number>();
  const conversionCounts = new Map<string, number>();
  const commissionMap = new Map<string, { cents: number; currency: string }>();

  if (ids.length > 0) {
    const { data: links } = await admin
      .from("affiliate_links")
      .select("affiliate_id")
      .in("affiliate_id", ids);
    for (const link of links ?? []) {
      linkCounts.set(
        link.affiliate_id,
        (linkCounts.get(link.affiliate_id) ?? 0) + 1,
      );
    }

    const { data: ledger } = await admin
      .from("financial_ledger")
      .select("affiliate_id, affiliate_commission_cents, currency")
      .in("affiliate_id", ids)
      .eq("entry_type", "sale");

    for (const row of ledger ?? []) {
      if (!row.affiliate_id) continue;
      conversionCounts.set(
        row.affiliate_id,
        (conversionCounts.get(row.affiliate_id) ?? 0) + 1,
      );
      const prev = commissionMap.get(row.affiliate_id) ?? {
        cents: 0,
        currency: row.currency ?? "NZD",
      };
      prev.cents += row.affiliate_commission_cents ?? 0;
      prev.currency = row.currency ?? prev.currency;
      commissionMap.set(row.affiliate_id, prev);
    }
  }

  const total = count ?? 0;
  return {
    affiliates: affiliates.map((row) => {
      const commission = commissionMap.get(row.id);
      const full = [row.first_name, row.last_name].filter(Boolean).join(" ").trim();
      return {
        id: row.id,
        displayName: full || row.username?.trim() || row.email?.trim() || "Affiliate",
        email: row.email,
        affiliateEnabled: Boolean(row.affiliate_enabled),
        links: linkCounts.get(row.id) ?? 0,
        conversions: conversionCounts.get(row.id) ?? 0,
        commissionCents: commission?.cents ?? 0,
        currency: commission?.currency ?? "NZD",
      };
    }),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)),
  };
}
