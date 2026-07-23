"use client";

import { useState } from "react";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

type GuideHeroProps = {
  title: string;
  coverGradient: string;
  thumbnailGradients: string[];
  isBestseller: boolean;
};

export function GuideHero({
  title,
  coverGradient,
  thumbnailGradients,
  isBestseller,
}: GuideHeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeGradient = thumbnailGradients[activeIndex] ?? coverGradient;

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl shadow-lg shadow-slate-200/60 ring-1 ring-slate-100">
        <div
          className={cn(
            "aspect-[4/5] bg-gradient-to-br transition-all duration-500 sm:aspect-[3/4]",
            activeGradient,
          )}
          role="img"
          aria-label={`Cover image for ${title}`}
        />
        {isBestseller && (
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1.5 text-sm font-bold text-amber-950 shadow-md">
            <TrendingUp className="h-4 w-4" />
            Bestseller
          </span>
        )}
      </div>

      <div className="flex gap-3">
        {thumbnailGradients.map((gradient, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`View image ${index + 1}`}
            className={cn(
              "h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-2 transition-all duration-200 hover:scale-105 sm:h-20 sm:w-20",
              activeIndex === index
                ? "ring-indigo-600 shadow-md"
                : "ring-slate-200 opacity-70 hover:opacity-100",
            )}
          >
            <div className={cn("h-full w-full bg-gradient-to-br", gradient)} />
          </button>
        ))}
      </div>
    </div>
  );
}
