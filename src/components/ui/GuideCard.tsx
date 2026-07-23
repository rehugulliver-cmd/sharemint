import { Star } from "lucide-react";
import type { Guide } from "@/types/guide";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type GuideCardProps = {
  guide: Guide;
  className?: string;
};

export function GuideCard({ guide, className }: GuideCardProps) {
  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl bg-white shadow-md shadow-slate-200/60 ring-1 ring-slate-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-300/50",
        className,
      )}
    >
      <div
        className={cn(
          "relative aspect-[4/3] bg-gradient-to-br",
          guide.coverGradient,
        )}
      >
        <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/5" />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 backdrop-blur-sm">
          {guide.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-lg font-semibold text-slate-900 transition-colors group-hover:text-indigo-600">
          {guide.title}
        </h3>
        <p className="mt-1 text-sm text-slate-500">by {guide.author}</p>

        <div className="mt-3 flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "h-4 w-4",
                  i < Math.floor(guide.rating)
                    ? "fill-amber-400 text-amber-400"
                    : "fill-slate-200 text-slate-200",
                )}
              />
            ))}
          </div>
          <span className="text-sm font-medium text-slate-700">
            {guide.rating}
          </span>
          <span className="text-sm text-slate-400">
            ({guide.reviewCount})
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-5">
          <span className="text-2xl font-bold text-slate-900">
            ${guide.price}
          </span>
          <Button size="sm" comingSoon>
            Buy
          </Button>
        </div>
      </div>
    </article>
  );
}
