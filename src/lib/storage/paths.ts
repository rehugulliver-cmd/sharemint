/**
 * Builds safe, collision-proof Storage object paths. Original filenames are
 * never trusted or reused — only the extension is preserved — which avoids
 * path traversal, unicode/whitespace issues, and accidental overwrites.
 *
 * Path shape: `{creatorId}/{guideId}/{uuid}.{ext}` — the leading creatorId
 * segment is what Storage RLS policies check against `auth.uid()`, so
 * ownership is obvious from the path alone.
 */
function safeExtension(filename: string, fallback: string): string {
  const match = /\.([a-z0-9]+)$/i.exec(filename.trim());
  return match ? `.${match[1].toLowerCase()}` : fallback;
}

export function buildGuidePdfPath(
  creatorId: string,
  guideId: string,
  originalName: string,
): string {
  const ext = safeExtension(originalName, ".pdf");
  return `${creatorId}/${guideId}/${crypto.randomUUID()}${ext}`;
}

export function buildGuideThumbnailPath(
  creatorId: string,
  guideId: string,
  originalName: string,
): string {
  const ext = safeExtension(originalName, ".jpg");
  return `${creatorId}/${guideId}/${crypto.randomUUID()}${ext}`;
}

/**
 * True if `path` is inside the given creator+guide folder — used server-side
 * as a defense-in-depth check before a path is trusted and persisted/signed.
 */
export function isPathOwnedBy(
  path: string,
  creatorId: string,
  guideId: string,
): boolean {
  if (!path || !creatorId || !guideId) return false;
  if (path.includes("..") || path.startsWith("/") || path.includes("\\")) {
    return false;
  }
  const prefix = `${creatorId}/${guideId}/`;
  return path.startsWith(prefix) && path.length > prefix.length;
}

export function assertGuidePdfPath(
  path: string | null | undefined,
  creatorId: string,
  guideId: string,
): path is string {
  if (!path) return false;
  return isPathOwnedBy(path, creatorId, guideId);
}
