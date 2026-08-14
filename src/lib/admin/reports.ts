import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/profile";
import { requireAdmin } from "./requireAdmin";
import { writeAdminAuditLog } from "./audit";
import {
  ADMIN_PAGE_SIZE,
  isReportReason,
  isReportStatus,
  type ReportStatus,
} from "./constants";

export async function createGuideReport(input: {
  guideId: string;
  reason: string;
  description?: string;
}): Promise<{ success: true } | { success: false; error: string }> {
  const user = await requireUser();

  if (!isReportReason(input.reason)) {
    return { success: false, error: "Please choose a valid reason." };
  }

  const description = input.description?.trim().slice(0, 2000) || null;
  const supabase = await createClient();

  // Ensure the guide is visible to the reporter (published + not suspended via RLS).
  const { data: guide } = await supabase
    .from("guides")
    .select("id")
    .eq("id", input.guideId)
    .maybeSingle();

  if (!guide) {
    return { success: false, error: "Guide not found." };
  }

  const { error } = await supabase.from("reports").insert({
    reporter_id: user.id,
    guide_id: input.guideId,
    reason: input.reason,
    description,
    status: "open",
  });

  if (error) {
    return { success: false, error: "Could not submit report. Please try again." };
  }

  return { success: true };
}

export type AdminReportListItem = {
  id: string;
  reason: string;
  description: string | null;
  status: string;
  createdAt: string;
  guideId: string;
  guideTitle: string;
  reporterLabel: string;
};

export async function listAdminReports(input: {
  page?: number;
  status?: string;
}): Promise<{
  reports: AdminReportListItem[];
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
    .from("reports")
    .select(
      "id, reason, description, status, created_at, guide_id, reporter_id, guide:guides(title)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (input.status && isReportStatus(input.status)) {
    query = query.eq("status", input.status);
  }

  const { data, count, error } = await query;
  if (error) {
    throw new Error("Failed to load reports.");
  }

  const reporterIds = Array.from(
    new Set((data ?? []).map((r) => r.reporter_id).filter(Boolean)),
  );
  const reporterLabels: Record<string, string> = {};
  if (reporterIds.length > 0) {
    const { data: reporters } = await admin
      .from("profiles")
      .select("id, username, email")
      .in("id", reporterIds);
    for (const r of reporters ?? []) {
      reporterLabels[r.id] =
        r.username?.trim() || r.email?.trim() || r.id.slice(0, 8);
    }
  }

  const total = count ?? 0;
  return {
    reports: (data ?? []).map((row) => {
      const guideRaw = row.guide as
        | { title: string }
        | { title: string }[]
        | null;
      const guide = Array.isArray(guideRaw) ? guideRaw[0] : guideRaw;
      return {
        id: row.id,
        reason: row.reason,
        description: row.description,
        status: row.status,
        createdAt: row.created_at,
        guideId: row.guide_id,
        guideTitle: guide?.title ?? "Guide",
        reporterLabel: reporterLabels[row.reporter_id] ?? "Reporter",
      };
    }),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)),
  };
}

export async function updateReportStatus(
  reportId: string,
  status: ReportStatus,
  resolutionNote?: string,
): Promise<{ success: true } | { success: false; error: string }> {
  const adminUser = await requireAdmin();
  const admin = createAdminClient();

  if (!isReportStatus(status)) {
    return { success: false, error: "Invalid status." };
  }

  const { data: existing } = await admin
    .from("reports")
    .select("id, status")
    .eq("id", reportId)
    .maybeSingle();

  if (!existing) {
    return { success: false, error: "Report not found." };
  }

  const updates: {
    status: ReportStatus;
    resolved_at?: string | null;
    resolved_by?: string | null;
    resolution_note?: string | null;
  } = { status };

  if (status === "resolved" || status === "dismissed") {
    updates.resolved_at = new Date().toISOString();
    updates.resolved_by = adminUser.id;
    updates.resolution_note = resolutionNote?.trim().slice(0, 1000) || null;
  } else {
    updates.resolved_at = null;
    updates.resolved_by = null;
  }

  const { error } = await admin.from("reports").update(updates).eq("id", reportId);
  if (error) {
    return { success: false, error: "Could not update report." };
  }

  await writeAdminAuditLog({
    adminId: adminUser.id,
    action: `report.${status}`,
    entityType: "report",
    entityId: reportId,
    metadata: { previous_status: existing.status },
  });

  return { success: true };
}
