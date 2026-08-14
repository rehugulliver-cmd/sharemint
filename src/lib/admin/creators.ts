import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "./requireAdmin";
import { writeAdminAuditLog } from "./audit";
import { ADMIN_PAGE_SIZE } from "./constants";

export type AdminCreatorListItem = {
  id: string;
  displayName: string;
  email: string | null;
  creatorStatus: string;
  publishedGuides: number;
  salesCents: number;
  earningsCents: number;
  currency: string;
};

function displayName(row: {
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
}): string {
  const full = [row.first_name, row.last_name].filter(Boolean).join(" ").trim();
  if (full) return full;
  if (row.username?.trim()) return row.username.trim();
  return row.email?.trim() || "Creator";
}

export async function listAdminCreators(input: {
  page?: number;
}): Promise<{
  creators: AdminCreatorListItem[];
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
    .select(
      "id, username, email, first_name, last_name, creator_status, creator_enabled",
      { count: "exact" },
    )
    .or("creator_enabled.eq.true,creator_status.eq.suspended")
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error("Failed to load creators.");
  }

  const creators = data ?? [];
  const ids = creators.map((c) => c.id);

  const guideCounts = new Map<string, number>();
  const salesMap = new Map<string, { sales: number; earnings: number; currency: string }>();

  if (ids.length > 0) {
    const { data: guides } = await admin
      .from("guides")
      .select("creator_id")
      .in("creator_id", ids)
      .eq("status", "published");

    for (const g of guides ?? []) {
      guideCounts.set(g.creator_id, (guideCounts.get(g.creator_id) ?? 0) + 1);
    }

    const { data: ledger } = await admin
      .from("financial_ledger")
      .select("creator_id, gross_amount_cents, creator_amount_cents, currency")
      .in("creator_id", ids)
      .eq("entry_type", "sale");

    for (const row of ledger ?? []) {
      const prev = salesMap.get(row.creator_id) ?? {
        sales: 0,
        earnings: 0,
        currency: row.currency ?? "NZD",
      };
      prev.sales += row.gross_amount_cents ?? 0;
      prev.earnings += row.creator_amount_cents ?? 0;
      prev.currency = row.currency ?? prev.currency;
      salesMap.set(row.creator_id, prev);
    }
  }

  const total = count ?? 0;
  return {
    creators: creators.map((row) => {
      const sales = salesMap.get(row.id);
      return {
        id: row.id,
        displayName: displayName(row),
        email: row.email,
        creatorStatus: row.creator_status ?? "active",
        publishedGuides: guideCounts.get(row.id) ?? 0,
        salesCents: sales?.sales ?? 0,
        earningsCents: sales?.earnings ?? 0,
        currency: sales?.currency ?? "NZD",
      };
    }),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)),
  };
}

export async function setCreatorSuspended(
  creatorId: string,
  suspended: boolean,
): Promise<{ success: true } | { success: false; error: string }> {
  const adminUser = await requireAdmin();
  const admin = createAdminClient();

  const { data: profile } = await admin
    .from("profiles")
    .select("id, creator_enabled, creator_status")
    .eq("id", creatorId)
    .maybeSingle();

  if (!profile) {
    return { success: false, error: "Creator not found." };
  }

  const { error } = await admin
    .from("profiles")
    .update({
      creator_status: suspended ? "suspended" : "active",
      creator_enabled: suspended ? false : true,
    })
    .eq("id", creatorId);

  if (error) {
    return { success: false, error: "Could not update creator status." };
  }

  await writeAdminAuditLog({
    adminId: adminUser.id,
    action: suspended ? "creator.suspend" : "creator.unsuspend",
    entityType: "profile",
    entityId: creatorId,
    metadata: { previous_status: profile.creator_status },
  });

  return { success: true };
}
