/**
 * Converts a guide title into a URL-friendly slug, e.g. "AI for Māori
 * Educators" -> "ai-for-maori-educators". Diacritics are stripped via
 * Unicode normalisation rather than deleted outright, so accented Latin
 * characters degrade to their closest ASCII letter instead of vanishing.
 */
export function slugify(value: string): string {
  const normalized = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalized.slice(0, 80) || "guide";
}

/** Appends a numeric suffix for slug collision retries: base, base-2, base-3, ... */
export function withSlugAttempt(baseSlug: string, attempt: number): string {
  return attempt <= 1 ? baseSlug : `${baseSlug}-${attempt}`;
}
