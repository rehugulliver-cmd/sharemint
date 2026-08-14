export const DASHBOARD_PATH = "/dashboard";
export const DASHBOARD_PURCHASES_PATH = "/dashboard/purchases";
export const DASHBOARD_SAVED_PATH = "/dashboard/saved";
export const DASHBOARD_SETTINGS_PATH = "/dashboard/settings";
export const DASHBOARD_AFFILIATE_PATH = "/dashboard/affiliate";
export const DASHBOARD_AFFILIATE_ONBOARDING_PATH = "/dashboard/affiliate/onboarding";
export const DASHBOARD_AFFILIATE_GUIDES_PATH = "/dashboard/affiliate/guides";
export const DASHBOARD_AFFILIATE_LINKS_PATH = "/dashboard/affiliate/links";
export const DASHBOARD_AFFILIATE_EARNINGS_PATH = "/dashboard/affiliate/earnings";
export const CREATOR_DASHBOARD_PATH = "/dashboard/creator";
export const CREATOR_ONBOARDING_PATH = "/dashboard/creator/onboarding";
export const CREATOR_UPLOAD_PATH = "/dashboard/creator/upload";
export const CREATOR_EARNINGS_PATH = "/dashboard/creator/earnings";
export const CREATOR_PAYOUTS_PATH = "/dashboard/creator/payouts";
export const CHECKOUT_SUCCESS_PATH = "/checkout/success";
export const CHECKOUT_CANCEL_PATH = "/checkout/cancel";

/** Checkout review path for a published guide slug (login `next` target). */
export function checkoutPathForSlug(slug: string): string {
  return `/checkout/${slug.trim()}`;
}

export const ADMIN_PATH = "/admin";
export const ADMIN_USERS_PATH = "/admin/users";
export const ADMIN_CREATORS_PATH = "/admin/creators";
export const ADMIN_AFFILIATES_PATH = "/admin/affiliates";
export const ADMIN_GUIDES_PATH = "/admin/guides";
export const ADMIN_ORDERS_PATH = "/admin/orders";
export const ADMIN_FINANCIALS_PATH = "/admin/financials";
export const ADMIN_REPORTS_PATH = "/admin/reports";

export const VALID_ROUTES = [
  "/",
  "/browse",
  "/login",
  "/signup",
  CHECKOUT_SUCCESS_PATH,
  CHECKOUT_CANCEL_PATH,
  DASHBOARD_PATH,
  DASHBOARD_PURCHASES_PATH,
  DASHBOARD_SAVED_PATH,
  DASHBOARD_SETTINGS_PATH,
  DASHBOARD_AFFILIATE_PATH,
  DASHBOARD_AFFILIATE_ONBOARDING_PATH,
  DASHBOARD_AFFILIATE_GUIDES_PATH,
  DASHBOARD_AFFILIATE_LINKS_PATH,
  DASHBOARD_AFFILIATE_EARNINGS_PATH,
  CREATOR_DASHBOARD_PATH,
  CREATOR_ONBOARDING_PATH,
  CREATOR_UPLOAD_PATH,
  CREATOR_EARNINGS_PATH,
  CREATOR_PAYOUTS_PATH,
  ADMIN_PATH,
  ADMIN_USERS_PATH,
  ADMIN_CREATORS_PATH,
  ADMIN_AFFILIATES_PATH,
  ADMIN_GUIDES_PATH,
  ADMIN_ORDERS_PATH,
  ADMIN_FINANCIALS_PATH,
  ADMIN_REPORTS_PATH,
] as const;

export function isValidInternalRoute(href: string): boolean {
  if (!href || href.startsWith("#")) return true;

  const [pathWithQuery] = href.split("#");
  const [path] = pathWithQuery.split("?");

  if (path === "/" || path === "") return true;
  if ((VALID_ROUTES as readonly string[]).includes(path)) return true;

  // Any published guide product URL — slug validated by the page/data layer.
  if (path.startsWith("/guides/") && path.length > "/guides/".length) {
    return true;
  }

  // Checkout review for a published guide slug (auth + catalogue enforced server-side).
  if (path.startsWith("/checkout/") && path.length > "/checkout/".length) {
    const rest = path.slice("/checkout/".length);
    if (rest === "success" || rest === "cancel") return false;
    return rest.length > 0 && !rest.includes("/");
  }

  // Per-guide management/preview pages are server-rendered with real guide
  // ids, so there's no static list to validate against — trust the prefix.
  if (path.startsWith(`${CREATOR_DASHBOARD_PATH}/guides/`)) {
    const rest = path.replace(`${CREATOR_DASHBOARD_PATH}/guides/`, "");
    const id = rest.replace(/\/preview$/, "");
    return id.length > 0;
  }

  // Admin detail routes with ids.
  if (path.startsWith(`${ADMIN_USERS_PATH}/`) && path.length > ADMIN_USERS_PATH.length + 1) {
    return true;
  }
  if (path.startsWith(`${ADMIN_ORDERS_PATH}/`) && path.length > ADMIN_ORDERS_PATH.length + 1) {
    return true;
  }

  // Login with return path for save/purchase redirects.
  if (path === "/login") return true;

  // Authenticated purchase download endpoint (ownership enforced server-side).
  if (/^\/api\/guides\/[^/]+\/download$/.test(path)) {
    return true;
  }

  return false;
}

/** Builds `/login?next=...` for post-auth return to an internal path. */
export function loginHref(nextPath?: string | null): string {
  if (!nextPath || !nextPath.startsWith("/") || nextPath.startsWith("//")) {
    return "/login";
  }
  if (!isValidInternalRoute(nextPath)) {
    return "/login";
  }
  return `/login?next=${encodeURIComponent(nextPath)}`;
}
