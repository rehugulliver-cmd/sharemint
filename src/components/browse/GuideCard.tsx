"use client";

import { useState } from "react";
import { BadgeCheck, Heart, Star, TrendingUp, Users } from "lucide-react";
import type { BrowseGuide } from "@/types/browse";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type GuideCardProps = {
  guide: BrowseGuide;
  className?: string;
};

export function GuideCard({ guide, className }: GuideCardProps) {
  const [saved, setSaved] = useState(false);

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl bg-white shadow-md shadow-slate-200/60 ring-1 ring-slate-100 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-slate-300/50",
        className,
      )}
    >
      <div className="relative">
        <div
          className={cn(
            "aspect-[16/10] bg-gradient-to-br transition-transform duration-500 group-hover:scale-[1.02]",
            guide.coverGradient,
          )}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {guide.isBestseller && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-amber-950 shadow-sm">
              <TrendingUp className="h-3 w-3" />
              Bestseller
            </span>
          )}
          {guide.affiliateAvailable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600/90 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              <Users className="h-3 w-3" />
              Affiliate
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setSaved((s) => !s)}
          aria-label={saved ? "Remove from saved" : "Save guide"}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:text-rose-500"
        >
          <Heart
            className={cn(
              "h-4 w-4 transition-colors",
              saved && "fill-rose-500 text-rose-500",
            )}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <span className="mb-2 inline-flex w-fit rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          {guide.category}
        </span>

        <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-slate-900 transition-colors group-hover:text-indigo-600">
          {guide.title}
        </h3>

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
                <BadgeCheck className="h-4 w-4 shrink-0 text-indigo-500" />
              )}
            </p>
            <p className="text-xs text-slate-400">{guide.difficulty}</p>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "h-3.5 w-3.5",
                  i < Math.floor(guide.rating)
                    ? "fill-amber-400 text-amber-400"
                    : "fill-slate-200 text-slate-200",
                )}
              />
            ))}
          </div>
          <span className="text-sm font-semibold text-slate-700">
            {guide.rating}
          </span>
          <span className="text-sm text-slate-400">
            ({guide.reviewCount.toLocaleString()})
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="text-2xl font-bold text-slate-900">
            {guide.price === 0 ? (
              <span className="text-emerald-600">Free</span>
            ) : (
              <>${guide.price}</>
            )}
          </span>
          <Button size="sm" comingSoon>
            Buy Now
          </Button>
        </div>
      </div>
    </article>
  );
}
