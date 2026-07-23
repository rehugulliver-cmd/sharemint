import { DASHBOARD_ROUTES } from "./mockAuth";

export const VALID_ROUTES = [
  "/",
  "/browse",
  "/login",
  "/signup",
  "/guides/complete-ai-business-toolkit",
  ...DASHBOARD_ROUTES,
] as const;

export const GUIDE_SLUGS = ["complete-ai-business-toolkit"] as const;

export function isValidInternalRoute(href: string): boolean {
  if (!href || href.startsWith("#")) return true;

  const [path] = href.split("#");

  if (path === "/" || path === "") return true;
  if ((VALID_ROUTES as readonly string[]).includes(path)) return true;

  if (path.startsWith("/guides/")) {
    const slug = path.replace("/guides/", "");
    return (GUIDE_SLUGS as readonly string[]).includes(slug);
  }

  if (path.startsWith("/dashboard/")) {
    return (DASHBOARD_ROUTES as readonly string[]).includes(
      path as (typeof DASHBOARD_ROUTES)[number],
    );
  }

  return false;
}
