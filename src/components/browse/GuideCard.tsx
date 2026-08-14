"use client";

import Link from "next/link";
import { BadgeCheck, TrendingUp, Users } from "lucide-react";
import type { BrowseGuide } from "@/types/browse";
import { Button } from "@/components/ui/Button";
import { StarRating } from "@/components/ui/StarRating";
import { formatGuidePrice } from "@/lib/guides/format";
import { cn } from "@/lib/utils";

type GuideCardProps = {
  guide: BrowseGuide;
  className?: string;
};

export function GuideCard({ guide, className }: GuideCardProps) {
  const detailHref = guide.slug ? `/guides/${guide.slug}` : null;

  const cover = (
    <div className="relative">
      {guide.coverImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={guide.coverImageUrl}
          alt={`Cover image for ${guide.title}`}
          className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
      ) : (
        <div
          className={cn(
            "aspect-[16/10] bg-gradient-to-br transition-transform duration-500 group-hover:scale-[1.02]",
            guide.coverGradient,
          )}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
        {guide.isBestseller && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-amber-950 shadow-sm">
            <TrendingUp className="h-3 w-3" />
            Bestseller
          </span>
        )}
        {guide.affiliateAvailable && (
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-600/90 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            <Users className="h-3 w-3" />
            Affiliate
          </span>
        )}
      </div>
    </div>
  );

  const titleBlock = (
    <>
      <span className="mb-2 inline-flex w-fit rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
        {guide.category}
      </span>
      <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-slate-900 transition-colors group-hover:text-brand-600">
        {guide.title}
      </h3>
    </>
  );

  return (
    <article
      className={cn(
        "sm-card group flex flex-col overflow-hidden p-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]",
        className,
      )}
    >
      {detailHref ? (
        <Link href={detailHref} className="block">
          {cover}
        </Link>
      ) : (
        cover
      )}

      <div className="flex flex-1 flex-col p-5">
        {detailHref ? (
          <Link href={detailHref} className="block">
            {titleBlock}
          </Link>
        ) : (
          titleBlock
        )}

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">
          {guide.description}
        </p>

        <div className="mt-4 flex items-center gap-2.5">
          <div
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white",
              guide.authorColor,
            )}
          >
            {guide.authorInitials}
          </div>
          <div className="min-w-0">
            <p className="flex items-center gap-1 truncate text-sm font-medium text-slate-800">
              {guide.author}
              {guide.creatorVerified && (
                <BadgeCheck className="h-4 w-4 shrink-0 text-brand-500" />
              )}
            </p>
          </div>
        </div>

        {guide.reviewCount > 0 && (
          <StarRating
            rating={guide.rating}
            showValue
            reviewCount={guide.reviewCount}
            size="sm"
            className="mt-3"
          />
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span
            className={cn(
              "text-2xl font-bold text-slate-900",
              guide.price === 0 && "text-brand-600",
            )}
          >
            {formatGuidePrice(guide.price, guide.currency)}
          </span>
          {detailHref ? (
            <Button size="sm" href={detailHref} variant="secondary">
              View Guide
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
