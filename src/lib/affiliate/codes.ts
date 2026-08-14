const CODE_ALPHABET =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

/** Cryptographically random referral code (no sequential user ids). */
export function generateAffiliateCode(length = 12): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += CODE_ALPHABET[bytes[i]! % CODE_ALPHABET.length];
  }
  return out;
}

const CODE_PATTERN = /^[A-Za-z0-9_-]{8,32}$/;

export function isValidAffiliateCodeFormat(code: string): boolean {
  return CODE_PATTERN.test(code.trim());
}

export const AFFILIATE_REF_COOKIE = "sm_aff_ref";
export const AFFILIATE_REF_AT_COOKIE = "sm_aff_ref_at";

export function buildAffiliateGuideUrl(slug: string, code: string): string {
  const params = new URLSearchParams({ ref: code });
  return `/guides/${slug}?${params.toString()}`;
}
