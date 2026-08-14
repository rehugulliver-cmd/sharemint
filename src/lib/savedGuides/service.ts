import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/profile";
import { getGuideThumbnailPublicUrl } from "@/lib/storage/service";
import { loadPublicGuideSummariesByIds } from "@/lib/guides/publicCatalog";
import type { PublicGuideRow } from "@/lib/guides/types";

export type SavedGuideItem = {
  savedAt: string;
  guide: PublicGuideRow;
  coverImageUrl: string | null;
};

/**
 * Lists the current user's saved guides. Only published marketplace guides
 * are returned — if a guide was archived after being saved, it is omitted
 * rather than leaking non-public content into the account area.
 */
export async function getSavedGuidesForCurrentUser(): Promise<SavedGuideItem[]> {
  const currentUser = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("saved_guides")
    .select("created_at, guide_id")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error || !data) {
    throw new Error("Failed to load saved guides.");
  }

  const summaries = await loadPublicGuideSummariesByIds(
    data.map((row) => row.guide_id),
  );

  return data.flatMap((row) => {
    const summary = summaries.get(row.guide_id);
    if (!summary || summary.status !== "published") return [];

    const guide: PublicGuideRow = {
      id: summary.id,
      creator_id: summary.creator_id,
      title: summary.title,
      slug: summary.slug,
      short_description: summary.short_description,
      category: summary.category,
      price: summary.price,
      currency: summary.currency,
      status: summary.status as PublicGuideRow["status"],
      thumbnail_path: summary.thumbnail_path,
      published_at: null,
      created_at: null,
    };

    return [
      {
        savedAt: row.created_at,
        guide,
        coverImageUrl: getGuideThumbnailPublicUrl(summary.thumbnail_path),
      },
    ];
  });
}

/** Whether the current user has saved a specific guide (false when signed out). */
export async function isGuideSavedByCurrentUser(guideId: string): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return false;

  const { data } = await supabase
    .from("saved_guides")
    .select("id")
    .eq("user_id", user.id)
    .eq("guide_id", guideId)
    .maybeSingle();

  return Boolean(data);
}
