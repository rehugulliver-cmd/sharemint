export const SITE_NAME = "ShareMint";
export const SITE_TAGLINE = "Turn Knowledge Into Income";
export const SITE_DESCRIPTION =
  "Buy, sell and promote premium digital guides. The modern marketplace for creators, affiliates, and learners.";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://sharemint.com";

export function pageTitle(page?: string): string {
  return page ? `${page} — ${SITE_NAME}` : `${SITE_NAME} — ${SITE_TAGLINE}`;
}
