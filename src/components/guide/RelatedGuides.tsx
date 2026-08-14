import type { BrowseGuide } from "@/types/browse";
import { GuideCard } from "@/components/browse/GuideCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

type RelatedGuidesProps = {
  guides: BrowseGuide[];
};

/**
 * Same-category published guides, excluding the one currently being
 * viewed — see `getRelatedPublishedGuides`. Renders nothing when there are
 * no matches, per spec (no recommendation engine, no "same creator"/
 * "trending" tabs until that data actually exists).
 */
export function RelatedGuides({ guides }: RelatedGuidesProps) {
  if (guides.length === 0) return null;

  return (
    <section
      className="mt-16 border-t border-slate-200 pt-16"
      aria-label="Related guides"
    >
      <SectionHeading
        align="left"
        title="Related Guides"
        description="More guides from this category"
        className="max-w-none"
      />

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {guides.map((guide) => (
          <GuideCard key={guide.id} guide={guide} />
        ))}
      </div>
    </section>
  );
}
