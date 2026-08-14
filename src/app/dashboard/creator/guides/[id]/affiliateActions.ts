"use server";

import { revalidatePath } from "next/cache";
import { requireCreator } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { getDefaultAffiliateCommissionBps } from "@/lib/affiliate/config";
import { CREATOR_DASHBOARD_PATH } from "@/lib/routes";

export type GuideAffiliateSettingsState = { error: string | null; success?: boolean };

export async function updateGuideAffiliateSettingsAction(
  _prev: GuideAffiliateSettingsState,
  formData: FormData,
): Promise<GuideAffiliateSettingsState> {
  const guideId = String(formData.get("guideId") ?? "").trim();
  if (!guideId) return { error: "Missing guide id." };

  const currentUser = await requireCreator();
  const enabled = formData.get("affiliateEnabled") === "on";
  const commissionRaw = String(formData.get("affiliateCommissionPercent") ?? "").trim();

  let commissionBps: number | null = null;
  if (commissionRaw !== "") {
    const percent = Number(commissionRaw);
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
      return { error: "Commission must be between 0 and 100%." };
    }
    commissionBps = Math.round(percent * 100);
  } else if (enabled) {
    commissionBps = getDefaultAffiliateCommissionBps();
  }

  const supabase = await createClient();
  const { data: owned } = await supabase
    .from("guides")
    .select("id")
    .eq("id", guideId)
    .eq("creator_id", currentUser.id)
    .maybeSingle();

  if (!owned) {
    return { error: "Guide not found." };
  }

  const { error } = await supabase
    .from("guides")
    .update({
      affiliate_enabled: enabled,
      affiliate_commission_bps: enabled ? commissionBps : null,
    })
    .eq("id", guideId)
    .eq("creator_id", currentUser.id);

  if (error) {
    return { error: "Could not update affiliate settings." };
  }

  revalidatePath(`/dashboard/creator/guides/${guideId}`);
  revalidatePath(CREATOR_DASHBOARD_PATH);
  return { error: null, success: true };
}
