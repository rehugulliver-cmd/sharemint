import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "./requireAdmin";
import { writeAdminAuditLog } from "./audit";
import { ADMIN_PAGE_SIZE } from "./constants";
import { getGuideThumbnailPublicUrl } from "@/lib/storage/service";

export type AdminGuideListItem = {
  id: string;
  title: string;
  slug: string | null;
  category: string | null;
  price: number | null;
  currency: string;
  status: string;
  adminSuspended: boolean;
  publishedAt: string | null;
  createdAt: string;
  creatorId: string;
  creatorName: string;
  thumbnailUrl: string | null;
};

export async function listAdminGuides(input: {
  page?: number;
  status?: string;
  search?: string;
}): Promise<{
  guides: AdminGuideListItem[];
  total: number;
  page: number;
  totalPages: number;
}> {
  await requireAdmin();
  const admin = createAdminClient();
  const page = Math.max(1, input.page ?? 1);
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  const to = from + ADMIN_PAGE_SIZE - 1;

  let query = admin
    .from("guides")
    .select(
      "id, title, slug, category, price, currency, status, admin_suspended, published_at, created_at, creator_id, thumbnail_path",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (
    input.status === "draft" ||
    input.status === "published" ||
    input.status === "archived"
  ) {
    query = query.eq("status", input.status);
  }

  const search = input.search?.trim().replace(/[%_,]/g, "").slice(0, 100);
  if (search) {
    query = query.ilike("title", `%${search}%`);
  }

  const { data, count, error } = await query;
  if (error) {
    throw new Error("Failed to load guides.");
  }

  const creatorIds = Array.from(
    new Set((data ?? []).map((g) => g.creator_id).filter(Boolean)),
  );
  const nameMap: Record<string, string> = {};
  if (creatorIds.length > 0) {
    const { data: profiles } = await admin
      .from("profiles")
      .select("id, username, first_name, last_name, email")
      .in("id", creatorIds);
    for (const p of profiles ?? []) {
      const full = [p.first_name, p.last_name].filter(Boolean).join(" ").trim();
      nameMap[p.id] =
        full || p.username?.trim() || p.email?.trim() || "Creator";
    }
  }

  const total = count ?? 0;
  return {
    guides: (data ?? []).map((g) => ({
      id: g.id,
      title: g.title,
      slug: g.slug,
      category: g.category,
      price: g.price,
      currency: g.currency,
      status: g.status,
      adminSuspended: Boolean(g.admin_suspended),
      publishedAt: g.published_at,
      createdAt: g.created_at ?? "",
      creatorId: g.creator_id,
      creatorName: nameMap[g.creator_id] ?? "Creator",
      thumbnailUrl: getGuideThumbnailPublicUrl(g.thumbnail_path),
    })),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)),
  };
}

export async function suspendAdminGuide(
  guideId: string,
  reason?: string,
): Promise<{ success: true } | { success: false; error: string }> {
  const adminUser = await requireAdmin();
  const admin = createAdminClient();

  const { data: guide } = await admin
    .from("guides")
    .select("id, status, admin_suspended")
    .eq("id", guideId)
    .maybeSingle();

  if (!guide) {
    return { success: false, error: "Guide not found." };
  }

  const { error } = await admin
    .from("guides")
    .update({
      admin_suspended: true,
      admin_suspended_at: new Date().toISOString(),
      admin_suspension_reason: reason?.trim().slice(0, 500) || null,
    })
    .eq("id", guideId);

  if (error) {
    return { success: false, error: "Could not suspend guide." };
  }

  await writeAdminAuditLog({
    adminId: adminUser.id,
    action: "guide.suspend",
    entityType: "guide",
    entityId: guideId,
    metadata: { reason: reason?.trim().slice(0, 500) || null },
  });

  return { success: true };
}

export async function unsuspendAdminGuide(
  guideId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  const adminUser = await requireAdmin();
  const admin = createAdminClient();

  const { data: guide } = await admin
    .from("guides")
    .select("id")
    .eq("id", guideId)
    .maybeSingle();

  if (!guide) {
    return { success: false, error: "Guide not found." };
  }

  const { error } = await admin
    .from("guides")
    .update({
      admin_suspended: false,
      admin_suspended_at: null,
      admin_suspension_reason: null,
    })
    .eq("id", guideId);

  if (error) {
    return { success: false, error: "Could not restore guide." };
  }

  await writeAdminAuditLog({
    adminId: adminUser.id,
    action: "guide.unsuspend",
    entityType: "guide",
    entityId: guideId,
  });

  return { success: true };
}

export async function unpublishAdminGuide(
  guideId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  const adminUser = await requireAdmin();
  const admin = createAdminClient();

  const { data: guide } = await admin
    .from("guides")
    .select("id, status")
    .eq("id", guideId)
    .maybeSingle();

  if (!guide) {
    return { success: false, error: "Guide not found." };
  }

  if (guide.status !== "published") {
    return { success: false, error: "Only published guides can be unpublished." };
  }

  const { error } = await admin
    .from("guides")
    .update({
      status: "archived",
      archived_at: new Date().toISOString(),
    })
    .eq("id", guideId);

  if (error) {
    return { success: false, error: "Could not unpublish guide." };
  }

  await writeAdminAuditLog({
    adminId: adminUser.id,
    action: "guide.unpublish",
    entityType: "guide",
    entityId: guideId,
    metadata: { previous_status: guide.status },
  });

  return { success: true };
}
