import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DASHBOARD_AFFILIATE_ONBOARDING_PATH, DASHBOARD_PATH } from "@/lib/routes";
import type { Profile } from "@/types/profile";

export type CurrentUser = {
  id: string;
  email: string;
  profile: Profile | null;
};

const PROFILE_SELECT =
  "id, username, email, first_name, last_name, creator_enabled, affiliate_enabled, role, creator_status";

/**
 * Resolves the authenticated Supabase user plus their profile row.
 * Creator/affiliate access uses feature flags; staff admin uses `role`
 * (plus optional SHAREMINT_ADMIN_USER_IDS bootstrap) via requireAdmin().
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select(PROFILE_SELECT)
    .eq("id", user.id)
    .maybeSingle();

  return {
    id: user.id,
    email: user.email ?? data?.email ?? "",
    profile: data
      ? {
          id: data.id,
          username: data.username,
          email: data.email,
          first_name: data.first_name,
          last_name: data.last_name,
          creator_enabled: Boolean(data.creator_enabled),
          affiliate_enabled: Boolean(data.affiliate_enabled),
          role: data.role ?? "user",
          creator_status:
            data.creator_status === "suspended" ? "suspended" : "active",
        }
      : null,
  };
}

/** Guards any authenticated account route (dashboard, settings, purchases). */
export async function requireUser(): Promise<CurrentUser> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }
  return currentUser;
}

/**
 * Guards creator-only routes (e.g. /dashboard/creator, /dashboard/creator/upload).
 * Unauthenticated visitors are sent to login. Authenticated users without
 * `creator_enabled`, or with a suspended creator status, cannot access these
 * routes by URL alone — UI hiding is not the authorization boundary.
 */
export async function requireCreator(): Promise<CurrentUser> {
  const currentUser = await requireUser();

  if (
    !currentUser.profile?.creator_enabled ||
    currentUser.profile.creator_status === "suspended"
  ) {
    redirect(DASHBOARD_PATH);
  }

  return currentUser;
}

/** Guards affiliate-only routes. */
export async function requireAffiliate(): Promise<CurrentUser> {
  const currentUser = await requireUser();

  if (!currentUser.profile?.affiliate_enabled) {
    redirect(DASHBOARD_AFFILIATE_ONBOARDING_PATH);
  }

  return currentUser;
}
