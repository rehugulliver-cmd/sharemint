"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/profile";
import { getOrCreateAffiliateLink } from "@/lib/affiliate/links";
import {
  DASHBOARD_AFFILIATE_LINKS_PATH,
  DASHBOARD_AFFILIATE_PATH,
  DASHBOARD_PATH,
} from "@/lib/routes";

export type ActivateAffiliateState = { error: string | null };

export async function activateAffiliate(
  _prev: ActivateAffiliateState,
  formData: FormData,
): Promise<ActivateAffiliateState> {
  const acceptTerms = formData.get("acceptTerms") === "on";
  if (!acceptTerms) {
    return { error: "You must accept the Affiliate Terms to continue." };
  }

  const currentUser = await requireUser();
  const supabase = await createClient();

  const { error } = await supabase
    .from("profiles")
    .update({ affiliate_enabled: true })
    .eq("id", currentUser.id);

  if (error) {
    return { error: "Could not activate affiliate features. Please try again." };
  }

  revalidatePath(DASHBOARD_PATH);
  revalidatePath(DASHBOARD_AFFILIATE_PATH);
  redirect(DASHBOARD_AFFILIATE_PATH);
}

export async function getOrCreateAffiliateLinkAction(guideId: string) {
  const result = await getOrCreateAffiliateLink(guideId);
  if (result.success) {
    revalidatePath(DASHBOARD_AFFILIATE_LINKS_PATH);
    revalidatePath(DASHBOARD_AFFILIATE_PATH);
  }
  return result;
}
