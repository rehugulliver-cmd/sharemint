"use server";

import { revalidatePath } from "next/cache";
import { setCreatorSuspended } from "@/lib/admin/creators";
import {
  suspendAdminGuide,
  unsuspendAdminGuide,
  unpublishAdminGuide,
} from "@/lib/admin/guides";
import { updateReportStatus } from "@/lib/admin/reports";
import { isReportStatus } from "@/lib/admin/constants";
import {
  ADMIN_CREATORS_PATH,
  ADMIN_GUIDES_PATH,
  ADMIN_REPORTS_PATH,
  ADMIN_USERS_PATH,
} from "@/lib/routes";

export async function suspendCreatorAction(formData: FormData) {
  const creatorId = String(formData.get("creatorId") ?? "").trim();
  if (!creatorId) return;
  await setCreatorSuspended(creatorId, true);
  revalidatePath(ADMIN_CREATORS_PATH);
  revalidatePath(`${ADMIN_USERS_PATH}/${creatorId}`);
}

export async function unsuspendCreatorAction(formData: FormData) {
  const creatorId = String(formData.get("creatorId") ?? "").trim();
  if (!creatorId) return;
  await setCreatorSuspended(creatorId, false);
  revalidatePath(ADMIN_CREATORS_PATH);
  revalidatePath(`${ADMIN_USERS_PATH}/${creatorId}`);
}

export async function suspendGuideAction(formData: FormData) {
  const guideId = String(formData.get("guideId") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim();
  if (!guideId) return;
  await suspendAdminGuide(guideId, reason || undefined);
  revalidatePath(ADMIN_GUIDES_PATH);
}

export async function unsuspendGuideAction(formData: FormData) {
  const guideId = String(formData.get("guideId") ?? "").trim();
  if (!guideId) return;
  await unsuspendAdminGuide(guideId);
  revalidatePath(ADMIN_GUIDES_PATH);
}

export async function unpublishGuideAction(formData: FormData) {
  const guideId = String(formData.get("guideId") ?? "").trim();
  if (!guideId) return;
  await unpublishAdminGuide(guideId);
  revalidatePath(ADMIN_GUIDES_PATH);
}

export async function updateReportStatusAction(formData: FormData) {
  const reportId = String(formData.get("reportId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  const note = String(formData.get("resolutionNote") ?? "").trim();
  if (!reportId || !isReportStatus(status)) return;
  await updateReportStatus(reportId, status, note || undefined);
  revalidatePath(ADMIN_REPORTS_PATH);
}
