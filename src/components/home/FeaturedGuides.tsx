import { featuredGuides } from "@/data/guides";
import { GuideCard } from "@/components/ui/GuideCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";

export function FeaturedGuides() {
  return (
    <section id="featured" className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Featured Guides"
          title="Discover premium guides from top creators"
          description="Hand-picked guides across business, marketing, finance, and more — ready to help you level up."
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredGuides.map((guide) => (
            <GuideCard key={guide.id} guide={guide} />
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button href="/browse" variant="outline" size="lg">
            View All Guides
          </Button>
        </div>
      </div>
    </section>
  );
}
