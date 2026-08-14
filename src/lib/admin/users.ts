import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "./requireAdmin";
import { ADMIN_PAGE_SIZE } from "./constants";

export type AdminUserListItem = {
  id: string;
  displayName: string;
  email: string | null;
  role: string;
  creatorEnabled: boolean;
  affiliateEnabled: boolean;
  creatorStatus: string;
  createdAt: string | null;
};

export type AdminUserPage = {
  users: AdminUserListItem[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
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
  if (row.email?.trim()) return row.email.trim();
  return "User";
}

export async function listAdminUsers(input: {
  search?: string;
  page?: number;
}): Promise<AdminUserPage> {
  await requireAdmin();
  const admin = createAdminClient();
  const page = Math.max(1, input.page ?? 1);
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  const to = from + ADMIN_PAGE_SIZE - 1;

  let query = admin
    .from("profiles")
    .select(
      "id, username, email, first_name, last_name, role, creator_enabled, affiliate_enabled, creator_status, created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  const search = input.search?.trim();
  if (search) {
    const escaped = search.replace(/[%_,]/g, "").slice(0, 100);
    if (escaped) {
      query = query.or(
        `email.ilike.%${escaped}%,username.ilike.%${escaped}%,first_name.ilike.%${escaped}%,last_name.ilike.%${escaped}%`,
      );
    }
  }

  const { data, count, error } = await query;
  if (error) {
    throw new Error("Failed to load users.");
  }

  const total = count ?? 0;
  return {
    users: (data ?? []).map((row) => ({
      id: row.id,
      displayName: displayName(row),
      email: row.email,
      role: row.role ?? "user",
      creatorEnabled: Boolean(row.creator_enabled),
      affiliateEnabled: Boolean(row.affiliate_enabled),
      creatorStatus: row.creator_status ?? "active",
      createdAt: row.created_at,
    })),
    total,
    page,
    perPage: ADMIN_PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)),
  };
}

export async function getAdminUserDetail(userId: string) {
  await requireAdmin();
  const admin = createAdminClient();

  const { data: profile, error } = await admin
    .from("profiles")
    .select(
      "id, username, email, first_name, last_name, role, creator_enabled, affiliate_enabled, creator_status, created_at",
    )
    .eq("id", userId)
    .maybeSingle();

  if (error || !profile) {
    return null;
  }

  const [guides, orders, ledger] = await Promise.all([
    admin
      .from("guides")
      .select("id, title, status, price, currency, created_at, published_at, admin_suspended")
      .eq("creator_id", userId)
      .order("created_at", { ascending: false })
      .limit(50),
    admin
      .from("orders")
      .select("id, status, total_cents, currency, created_at")
      .eq("buyer_id", userId)
      .order("created_at", { ascending: false })
      .limit(25),
    admin
      .from("financial_ledger")
      .select(
        "gross_amount_cents, platform_fee_cents, affiliate_commission_cents, creator_amount_cents, currency, status, entry_type",
      )
      .eq("creator_id", userId)
      .eq("entry_type", "sale"),
  ]);

  let creatorEarningsCents = 0;
  let affiliateCommissionCents = 0;
  for (const row of ledger.data ?? []) {
    creatorEarningsCents += row.creator_amount_cents ?? 0;
  }

  const { data: affLedger } = await admin
    .from("financial_ledger")
    .select("affiliate_commission_cents")
    .eq("affiliate_id", userId)
    .eq("entry_type", "sale");

  for (const row of affLedger ?? []) {
    affiliateCommissionCents += row.affiliate_commission_cents ?? 0;
  }

  return {
    profile: {
      id: profile.id,
      displayName: displayName(profile),
      email: profile.email,
      role: profile.role ?? "user",
      creatorEnabled: Boolean(profile.creator_enabled),
      affiliateEnabled: Boolean(profile.affiliate_enabled),
      creatorStatus: profile.creator_status ?? "active",
      createdAt: profile.created_at,
    },
    guides: guides.data ?? [],
    orders: orders.data ?? [],
    earnings: {
      creatorEarningsCents,
      affiliateCommissionCents,
      currency: ledger.data?.[0]?.currency ?? "NZD",
    },
  };
}
