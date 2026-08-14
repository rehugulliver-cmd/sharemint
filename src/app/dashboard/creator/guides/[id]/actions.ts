"use server";

import { revalidatePath } from "next/cache";
import {
  archiveGuide,
  publishGuide,
  restoreGuide,
  updateGuide,
} from "@/lib/guides/service";
import type { GuideFieldErrors, UpdateGuideInput } from "@/lib/guides/types";
import { CREATOR_DASHBOARD_PATH, DASHBOARD_PATH } from "@/lib/routes";

export type GuideActionState = {
  error: string | null;
  fieldErrors?: GuideFieldErrors;
};

function guidePath(id: string) {
  return `/dashboard/creator/guides/${id}`;
}

function revalidateGuideViews(id: string, slug?: string | null) {
  revalidatePath(guidePath(id));
  revalidatePath(CREATOR_DASHBOARD_PATH);
  revalidatePath(DASHBOARD_PATH);
  revalidatePath("/browse");
  if (slug) {
    revalidatePath(`/guides/${slug}`);
  }
}

export async function updateGuideAction(
  _prevState: GuideActionState,
  formData: FormData,
): Promise<GuideActionState> {
  const id = String(formData.get("guideId") ?? "");
  if (!id) return { error: "Missing guide id." };

  const priceRaw = String(formData.get("price") ?? "").trim();

  // Only creator-controlled metadata — never status, creator_id, admin, or affiliate fields.
  const input: UpdateGuideInput = {
    title: String(formData.get("title") ?? ""),
    shortDescription: String(formData.get("shortDescription") ?? ""),
    description: String(formData.get("description") ?? ""),
    category: String(formData.get("category") ?? ""),
    price: priceRaw === "" ? null : Number(priceRaw),
    currency: String(formData.get("currency") ?? ""),
  };

  const result = await updateGuide(id, input);
  if (!result.success) {
    return { error: result.error, fieldErrors: result.fieldErrors };
  }

  revalidateGuideViews(id, result.guide.slug);
  return { error: null };
}

export async function publishGuideAction(
  _prevState: GuideActionState,
  formData: FormData,
): Promise<GuideActionState> {
  const id = String(formData.get("guideId") ?? "");
  if (!id) return { error: "Missing guide id." };

  const result = await publishGuide(id);
  if (!result.success) {
    return { error: result.error };
  }

  revalidateGuideViews(id, result.guide.slug);
  return { error: null };
}

export async function archiveGuideAction(
  _prevState: GuideActionState,
  formData: FormData,
): Promise<GuideActionState> {
  const id = String(formData.get("guideId") ?? "");
  if (!id) return { error: "Missing guide id." };

  const result = await archiveGuide(id);
  if (!result.success) {
    return { error: result.error };
  }

  revalidateGuideViews(id, result.guide.slug);
  return { error: null };
}

export async function restoreGuideAction(
  _prevState: GuideActionState,
  formData: FormData,
): Promise<GuideActionState> {
  const id = String(formData.get("guideId") ?? "");
  if (!id) return { error: "Missing guide id." };

  const result = await restoreGuide(id);
  if (!result.success) {
    return { error: result.error };
  }

  revalidateGuideViews(id, result.guide.slug);
  return { error: null };
}
