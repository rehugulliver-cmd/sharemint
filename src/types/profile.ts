export type Profile = {
  id: string;
  username: string | null;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  creator_enabled: boolean;
  affiliate_enabled: boolean;
  role?: string;
  creator_status?: "active" | "suspended";
};

export type ProfileInsert = {
  id: string;
  username: string | null;
  email: string | null;
  creator_enabled: boolean;
  affiliate_enabled: boolean;
  first_name?: string | null;
  last_name?: string | null;
};

/** Public-facing display name from profile fields — never exposes email. */
export function getProfileDisplayName(
  profile: Pick<Profile, "username" | "first_name" | "last_name"> | null,
  emailFallback?: string,
): string {
  const first = profile?.first_name?.trim() ?? "";
  const last = profile?.last_name?.trim() ?? "";
  const full = `${first} ${last}`.trim();
  if (full) return full;

  const username = profile?.username?.trim();
  if (username) return username;

  if (emailFallback?.includes("@")) {
    return emailFallback.split("@")[0] || "there";
  }

  return "there";
}
