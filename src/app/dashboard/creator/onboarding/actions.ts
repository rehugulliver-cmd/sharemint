"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/profile";
import { CREATOR_DASHBOARD_PATH, DASHBOARD_PATH } from "@/lib/routes";

export type ActivateCreatorState = {
  error: string | null;
};

/**
 * Activates creator features on the caller's existing ShareMint profile.
 * Only updates `creator_enabled` for `auth.uid()` — never role or other
 * privileged columns. RLS + protect_profile_privileged_columns enforce the same.
 */
export async function activateCreator(
  _prevState: ActivateCreatorState,
  formData: FormData,
): Promise<ActivateCreatorState> {
  const displayName = String(formData.get("displayName") ?? "").trim();
  const businessName = String(formData.get("businessName") ?? "").trim();
  const country = String(formData.get("country") ?? "").trim();
  const acceptTerms = formData.get("acceptTerms") === "on";

  if (!displayName) {
    return { error: "Display name is required." };
  }

  if (!country) {
    return { error: "Please select your country." };
  }

  if (!acceptTerms) {
    return { error: "You must accept the Creator Terms to continue." };
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }

  if (!currentUser.profile) {
    return {
      error:
        "Your account profile could not be found. Please sign out and sign in again, or contact support.",
    };
  }

  if (currentUser.profile.creator_status === "suspended") {
    return {
      error:
        "Creator features are unavailable for this account. Please contact support.",
    };
  }

  if (currentUser.profile.creator_enabled) {
    redirect(CREATOR_DASHBOARD_PATH);
  }

  const supabase = await createClient();

  // Optional creator-facing metadata only (not used for authorization).
  const { error: metadataError } = await supabase.auth.updateUser({
    data: {
      creator_display_name: displayName,
      creator_business_name: businessName || null,
      creator_country: country,
    },
  });

  if (metadataError) {
    return {
      error: "Could not save your creator details. Please try again.",
    };
  }

  const { data: updated, error: profileError } = await supabase
    .from("profiles")
    .update({ creator_enabled: true })
    .eq("id", currentUser.id)
    .select("id, creator_enabled")
    .maybeSingle();

  if (profileError || !updated?.creator_enabled) {
    return {
      error: "Could not activate creator features. Please try again.",
    };
  }

  revalidatePath(DASHBOARD_PATH);
  revalidatePath(CREATOR_DASHBOARD_PATH);
  redirect(CREATOR_DASHBOARD_PATH);
}
