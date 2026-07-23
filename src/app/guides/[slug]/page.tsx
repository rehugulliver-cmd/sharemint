import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GuideHero } from "@/components/guide/GuideHero";
import { PurchaseCard } from "@/components/guide/PurchaseCard";
import { LearningOutcomes } from "@/components/guide/LearningOutcomes";
import { AudienceSection } from "@/components/guide/AudienceSection";
import { IncludedItems } from "@/components/guide/IncludedItems";
import { CreatorCard } from "@/components/guide/CreatorCard";
import { ReviewsSection } from "@/components/guide/ReviewCard";
import { GuideMetadata } from "@/components/guide/GuideMetadata";
import { RelatedGuides } from "@/components/guide/RelatedGuides";
import { getAllGuideSlugs, getGuideBySlug } from "@/data/guideDetails";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getAllGuideSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    return { title: "Guide Not Found — GuideMarket" };
  }

  return {
    title: `${guide.title} — GuideMarket`,
    description: guide.summary,
  };
}

export default async function GuideDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50/50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-5 lg:gap-12">
          <div className="lg:col-span-2">
            <GuideHero
              title={guide.title}
              coverGradient={guide.coverGradient}
              thumbnailGradients={guide.thumbnailGradients}
              isBestseller={guide.isBestseller}
            />
          </div>
          <div className="lg:col-span-3">
            <PurchaseCard
              category={guide.category}
              title={guide.title}
              creatorName={guide.creator.name}
              creatorInitials={guide.creator.initials}
              creatorColor={guide.creator.avatarColor}
              creatorVerified={guide.creator.verified}
              rating={guide.rating}
              reviewCount={guide.reviewCount}
              price={guide.price}
              summary={guide.summary}
              affiliateAvailable={guide.affiliateAvailable}
            />
          </div>
        </div>

        <div className="mt-12 grid gap-8 lg:mt-16 lg:grid-cols-3 lg:gap-12">
          <div className="space-y-8 lg:col-span-2">
            <section className="rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 sm:p-8">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                About This Guide
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-600">
                {guide.description.split("\n\n").map((paragraph) => (
                  <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                ))}
              </div>
            </section>

            <LearningOutcomes outcomes={guide.learningOutcomes} />
            <AudienceSection audiences={guide.audiences} />
            <IncludedItems items={guide.includedItems} />
            <CreatorCard creator={guide.creator} />
            <ReviewsSection
              reviews={guide.reviews}
              rating={guide.rating}
              reviewCount={guide.reviewCount}
            />
          </div>

          <GuideMetadata metadata={guide.metadata} />
        </div>

        <RelatedGuides guideIds={guide.relatedGuideIds} />
      </div>
    </main>
  );
}
