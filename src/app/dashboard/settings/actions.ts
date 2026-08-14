"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/profile";
import {
  DASHBOARD_PATH,
  DASHBOARD_SAVED_PATH,
  DASHBOARD_SETTINGS_PATH,
} from "@/lib/routes";

export type AccountActionState = {
  error: string | null;
  success?: string | null;
  fieldErrors?: Record<string, string>;
};

const initialOk: AccountActionState = { error: null };

function cleanName(value: FormDataEntryValue | null, max = 80): string {
  return String(value ?? "").trim().slice(0, max);
}

export async function updateAccountProfileAction(
  _prev: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const currentUser = await requireUser();
  const firstName = cleanName(formData.get("firstName"));
  const lastName = cleanName(formData.get("lastName"));
  const username = cleanName(formData.get("username"), 40);

  const fieldErrors: Record<string, string> = {};
  if (username.length > 0 && username.length < 2) {
    fieldErrors.username = "Display name must be at least 2 characters.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      first_name: firstName || null,
      last_name: lastName || null,
      username: username || null,
    })
    .eq("id", currentUser.id);

  if (error) {
    return { error: "Could not save your profile. Please try again." };
  }

  revalidatePath(DASHBOARD_PATH);
  revalidatePath(DASHBOARD_SETTINGS_PATH);

  return { ...initialOk, success: "Profile saved." };
}

export async function updatePasswordAction(
  _prev: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  await requireUser();

  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");

  if (password.length < 8) {
    return {
      error: "Password must be at least 8 characters.",
      fieldErrors: { password: "Password must be at least 8 characters." },
    };
  }
  if (password !== confirm) {
    return {
      error: "Passwords do not match.",
      fieldErrors: { confirmPassword: "Passwords do not match." },
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return { error: error.message || "Could not update password." };
  }

  return { ...initialOk, success: "Password updated." };
}

export async function toggleSavedGuideAction(
  _prev: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const currentUser = await requireUser();
  const guideId = String(formData.get("guideId") ?? "");
  const intent = String(formData.get("intent") ?? "save");

  if (!guideId) {
    return { error: "Guide not found." };
  }

  const supabase = await createClient();

  if (intent === "remove") {
    const { error } = await supabase
      .from("saved_guides")
      .delete()
      .eq("user_id", currentUser.id)
      .eq("guide_id", guideId);

    if (error) {
      return { error: "Could not remove this saved guide." };
    }

    revalidatePath(DASHBOARD_SAVED_PATH);
    return { ...initialOk, success: "Removed from saved guides." };
  }

  // Only published guides can be saved — drafts/archived must stay private.
  const { data: guide } = await supabase
    .from("guides")
    .select("id")
    .eq("id", guideId)
    .eq("status", "published")
    .maybeSingle();

  if (!guide) {
    return { error: "Only published guides can be saved." };
  }

  const { error } = await supabase.from("saved_guides").insert({
    user_id: currentUser.id,
    guide_id: guideId,
  });

  if (error) {
    // Unique violation = already saved — treat as success.
    if (error.code === "23505") {
      return { ...initialOk, success: "Already saved." };
    }
    return { error: "Could not save this guide." };
  }

  revalidatePath(DASHBOARD_SAVED_PATH);
  return { ...initialOk, success: "Guide saved." };
}
