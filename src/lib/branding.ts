export const SITE_NAME = "ShareMint";
export const SITE_TAGLINE = "Turn Knowledge Into Income";
export const SITE_DESCRIPTION =
  "Buy, sell and promote premium digital guides. The modern marketplace for creators, affiliates, and learners.";

function resolveSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) {
    try {
      return new URL(fromEnv).origin;
    } catch {
      // Ignore invalid env values and fall back below.
    }
  }

  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000";
  }

  return "https://sharemint.com";
}

export const SITE_URL = resolveSiteUrl();

export function pageTitle(page?: string): string {
  return page ? `${page} — ${SITE_NAME}` : `${SITE_NAME} — ${SITE_TAGLINE}`;
}
