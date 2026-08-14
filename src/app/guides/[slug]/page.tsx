import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GuideHero } from "@/components/guide/GuideHero";
import { PublicGuideHeroInfo } from "@/components/guide/PublicGuideHeroInfo";
import { PurchaseCta } from "@/components/guide/PurchaseCta";
import { ProductDescription } from "@/components/guide/ProductDescription";
import { RelatedGuides } from "@/components/guide/RelatedGuides";
import { ProductBreadcrumbs } from "@/components/guide/ProductBreadcrumbs";

import {
  getCreatorDisplayNames,
  getPublishedGuideBySlug,
  getRelatedPublishedGuides,
} from "@/lib/guides/service";
import { toBrowseGuide } from "@/lib/guides/mappers";
import { getGuideThumbnailPublicUrl } from "@/lib/storage/service";
import { getCurrentUser } from "@/lib/profile";
import { isGuideSavedByCurrentUser } from "@/lib/savedGuides/service";
import { currentUserOwnsGuide } from "@/lib/commerce/ownership";
import { SITE_NAME, SITE_URL } from "@/lib/branding";
import { AffiliateReferralCapture } from "@/components/affiliate/AffiliateReferralCapture";
import { ReportGuideButton } from "@/components/guide/ReportGuideButton";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string }>;
};

/** Ensure notFound() can set a real 404 status before the response streams. */
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = await getPublishedGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  const { [guide.creator_id]: creatorName = "Creator" } = await getCreatorDisplayNames([
    guide.creator_id,
  ]);
  const description =
    guide.short_description?.trim() || guide.description?.trim() || undefined;
  const thumbnailUrl = getGuideThumbnailPublicUrl(guide.thumbnail_path);

  return {
    title: guide.title,
    description,
    openGraph: {
      title: guide.title,
      description,
      type: "website",
      url: `${SITE_URL}/guides/${guide.slug}`,
      siteName: SITE_NAME,
      images: thumbnailUrl
        ? [{ url: thumbnailUrl, alt: `Cover image for ${guide.title}` }]
        : undefined,
    },
    twitter: {
      card: thumbnailUrl ? "summary_large_image" : "summary",
      title: guide.title,
      description,
    },
    other: {
      "product:price:amount": String(guide.price ?? 0),
      "product:price:currency": guide.currency,
    },
    authors: [{ name: creatorName }],
  };
}

export default async function GuideDetailPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const guide = await getPublishedGuideBySlug(slug);

  // `getPublishedGuideBySlug` enforces `status = published` in the query
  // itself, so a draft/archived guide's slug can never reach this point —
  // it resolves to `null` exactly like a slug that doesn't exist at all.
  if (!guide) {
    notFound();
  }

  const referralCode =
    typeof query.ref === "string" && query.ref.trim() ? query.ref.trim() : null;

  const [creatorNames, related, currentUser, isSaved, alreadyOwned] =
    await Promise.all([
      getCreatorDisplayNames([guide.creator_id]),
      getRelatedPublishedGuides(guide.category, guide.id),
      getCurrentUser(),
      isGuideSavedByCurrentUser(guide.id),
      currentUserOwnsGuide(guide.id),
    ]);

  const creatorName = creatorNames[guide.creator_id] ?? "Creator";
  const thumbnailUrl = getGuideThumbnailPublicUrl(guide.thumbnail_path);
  const guidePath = `/guides/${guide.slug}`;
  const relatedBrowseGuides = related.guides.map((relatedGuide) =>
    toBrowseGuide(relatedGuide, related.creatorNames[relatedGuide.creator_id] ?? "Creator"),
  );

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: guide.title,
    description: guide.short_description ?? guide.description ?? undefined,
    image: thumbnailUrl ?? undefined,
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/guides/${guide.slug}`,
      priceCurrency: guide.currency,
      price: guide.price ?? 0,
      availability: "https://schema.org/InStock",
    },
    author: { "@type": "Person", name: creatorName },
  };

  return (
    <main className="min-h-screen bg-slate-50/50 pb-16">
      <AffiliateReferralCapture code={referralCode} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <ProductBreadcrumbs
          title={guide.title}
          category={guide.category ?? "Uncategorised"}
        />

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <GuideHero
              title={guide.title}
              coverGradient="from-brand-500 via-brand-600 to-teal-400"
              coverImageUrl={thumbnailUrl}
              thumbnailGradients={[]}
              isBestseller={false}
            />
          </div>

          <div className="flex flex-col gap-8 lg:col-span-4">
            <PublicGuideHeroInfo
              title={guide.title}
              shortDescription={guide.short_description}
              category={guide.category}
              creatorName={creatorName}
              publishedAt={guide.published_at}
            />
          </div>

          <div className="hidden lg:col-span-3 lg:block">
            <PurchaseCta
              guideId={guide.id}
              guideSlug={guide.slug ?? slug}
              guidePath={guidePath}
              price={guide.price}
              currency={guide.currency}
              isAuthenticated={Boolean(currentUser)}
              isSaved={isSaved}
              alreadyOwned={alreadyOwned}
            />
            {currentUser ? <ReportGuideButton guideId={guide.id} /> : null}
          </div>
        </div>

        <div className="mt-8 lg:hidden">
          <PurchaseCta
            guideId={guide.id}
            guideSlug={guide.slug ?? slug}
            guidePath={guidePath}
            price={guide.price}
            currency={guide.currency}
            isAuthenticated={Boolean(currentUser)}
            isSaved={isSaved}
            alreadyOwned={alreadyOwned}
          />
          {currentUser ? <ReportGuideButton guideId={guide.id} /> : null}
        </div>

        <div className="mt-10 lg:mt-12">
          <ProductDescription
            description={guide.description?.trim() ?? ""}
            requirements={[]}
          />
        </div>

        <RelatedGuides guides={relatedBrowseGuides} />
      </div>
    </main>
  );
}
