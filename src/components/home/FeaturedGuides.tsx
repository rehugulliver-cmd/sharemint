import { GuideCard } from "@/components/browse/GuideCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { getPublishedGuides } from "@/lib/guides/service";
import { toBrowseGuide } from "@/lib/guides/mappers";

export async function FeaturedGuides() {
  let guides: Awaited<ReturnType<typeof getPublishedGuides>>["guides"] = [];
  let creatorNames: Record<string, string> = {};

  try {
    const result = await getPublishedGuides({
      sort: "newest",
      page: 1,
      perPage: 6,
    });
    guides = result.guides;
    creatorNames = result.creatorNames;
  } catch {
    guides = [];
  }

  return (
    <section id="featured" className="sm-section-muted py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Featured Guides"
          title="Discover digital guides from creators"
          description="Recently published ShareMint guides — browse the full marketplace for more."
        />

        {guides.length === 0 ? (
          <div className="mt-14 rounded-2xl bg-white px-6 py-16 text-center ring-1 ring-slate-100">
            <p className="text-base text-slate-600">
              Published guides will appear here as creators share them.
            </p>
            <Button href="/browse" variant="outline" size="lg" className="mt-6">
              Browse marketplace
            </Button>
          </div>
        ) : (
          <>
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((guide) => (
                <GuideCard
                  key={guide.id}
                  guide={toBrowseGuide(
                    guide,
                    creatorNames[guide.creator_id] ?? "Creator",
                  )}
                />
              ))}
            </div>

            <div className="mt-12 text-center">
              <Button href="/browse" variant="outline" size="lg">
                View All Guides
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
