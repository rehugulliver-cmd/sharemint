/**
 * Staff admin authorization.
 * Uses profiles.role = 'admin' and/or SHAREMINT_ADMIN_USER_IDS bootstrap.
 * Never trust browser-supplied admin flags.
 */

export function getBootstrapAdminUserIds(): Set<string> {
  const raw = process.env.SHAREMINT_ADMIN_USER_IDS?.trim();
  if (!raw) return new Set();
  return new Set(
    raw
      .split(",")
      .map((id) => id.trim())
      .filter((id) => id.length > 0),
  );
}

export function isStaffAdmin(
  userId: string,
  role: string | null | undefined,
): boolean {
  if (!userId) return false;
  if (role === "admin") return true;
  return getBootstrapAdminUserIds().has(userId);
}
