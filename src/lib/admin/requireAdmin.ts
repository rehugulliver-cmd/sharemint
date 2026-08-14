import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { DASHBOARD_PATH } from "@/lib/routes";
import { isStaffAdmin } from "./auth";
import type { CurrentUser } from "@/lib/profile";
import type { Profile } from "@/types/profile";

const ADMIN_PROFILE_SELECT =
  "id, username, email, first_name, last_name, creator_enabled, affiliate_enabled, role, creator_status";

export type AdminUser = CurrentUser & {
  profile: Profile & {
    role: string;
    creator_status: "active" | "suspended";
  };
};

/**
 * Server-side staff admin gate. Unauthenticated → login.
 * Authenticated non-admin → dashboard (no existence leak of admin area).
 */
export async function requireAdmin(): Promise<AdminUser> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  if (!isAdminClientConfigured()) {
    redirect(DASHBOARD_PATH);
  }

  // Read privileged fields with service role so we never rely on a
  // client-mutated session claim for authorization.
  const admin = createAdminClient();
  const { data } = await admin
    .from("profiles")
    .select(ADMIN_PROFILE_SELECT)
    .eq("id", user.id)
    .maybeSingle();

  if (!data || !isStaffAdmin(user.id, data.role)) {
    redirect(DASHBOARD_PATH);
  }

  return {
    id: user.id,
    email: user.email ?? data.email ?? "",
    profile: {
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
    },
  };
}
