import { BadgeCheck, Star } from "lucide-react";
import type { GuideReview } from "@/types/guideDetail";
import { cn } from "@/lib/utils";

type ReviewCardProps = {
  review: GuideReview;
};

export function ReviewCard({ review }: ReviewCardProps) {
  return (
    <article className="rounded-xl bg-slate-50 p-5 ring-1 ring-slate-100 transition-all duration-200 hover:bg-white hover:shadow-md hover:shadow-slate-200/50">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-slate-900">{review.name}</p>
          <p className="mt-0.5 text-xs text-slate-400">{review.date}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "h-3.5 w-3.5",
                  i < review.rating
                    ? "fill-amber-400 text-amber-400"
                    : "fill-slate-200 text-slate-200",
                )}
              />
            ))}
          </div>
          {review.verifiedPurchase && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
              <BadgeCheck className="h-3 w-3" />
              Verified
            </span>
          )}
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">{review.text}</p>
    </article>
  );
}

type ReviewsSectionProps = {
  reviews: GuideReview[];
  rating: number;
  reviewCount: number;
};

export function ReviewsSection({
  reviews,
  rating,
  reviewCount,
}: ReviewsSectionProps) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Customer Reviews
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {rating} out of 5 · {reviewCount.toLocaleString()} reviews
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </section>
  );
}
