"use client";

import { useState } from "react";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

type GuideHeroProps = {
  title: string;
  coverGradient: string;
  coverImageUrl?: string | null;
  thumbnailGradients: string[];
  isBestseller: boolean;
};

export function GuideHero({
  title,
  coverGradient,
  coverImageUrl,
  thumbnailGradients,
  isBestseller,
}: GuideHeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeGradient = thumbnailGradients[activeIndex] ?? coverGradient;

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl shadow-lg shadow-slate-200/60 ring-1 ring-slate-100">
        {coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverImageUrl}
            alt={`Cover image for ${title}`}
            className="aspect-[4/3] w-full object-cover transition-all duration-500 sm:aspect-[16/10] lg:aspect-[4/3]"
          />
        ) : (
          <div
            className={cn(
              "aspect-[4/3] bg-gradient-to-br transition-all duration-500 sm:aspect-[16/10] lg:aspect-[4/3]",
              activeGradient,
            )}
            role="img"
            aria-label={`Cover image for ${title}`}
          />
        )}
        {isBestseller && (
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1.5 text-sm font-bold text-amber-950 shadow-md">
            <TrendingUp className="h-4 w-4" />
            Bestseller
          </span>
        )}
      </div>

      {thumbnailGradients.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {thumbnailGradients.map((gradient, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View image ${index + 1}`}
              aria-current={activeIndex === index ? "true" : undefined}
              className={cn(
                "h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-2 transition-all duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-brand-600 focus-visible:ring-offset-2 sm:h-20 sm:w-20",
                activeIndex === index
                  ? "ring-brand-600 shadow-md"
                  : "ring-slate-200 opacity-70 hover:opacity-100",
              )}
            >
              <div className={cn("h-full w-full bg-gradient-to-br", gradient)} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
