export type AccountType = "customer" | "creator" | "affiliate";

export type MockUser = {
  firstName: string;
  lastName: string;
  email: string;
  accountType: AccountType;
};

const STORAGE_KEY = "guidemarket_mock_user";

export function saveMockUser(user: MockUser): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function getMockUser(): MockUser | null {
  if (typeof window === "undefined") return null;

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as MockUser;
  } catch {
    return null;
  }
}

export function clearMockUser(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

export function getDashboardPath(accountType: AccountType): string {
  return `/dashboard/${accountType}`;
}

export const DASHBOARD_ROUTES = [
  "/dashboard/customer",
  "/dashboard/creator",
  "/dashboard/creator/upload",
  "/dashboard/affiliate",
] as const;
