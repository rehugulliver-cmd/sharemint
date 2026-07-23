import { BadgeCheck, Star } from "lucide-react";
import type { GuideCreator } from "@/types/guideDetail";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type CreatorCardProps = {
  creator: GuideCreator;
};

export function CreatorCard({ creator }: CreatorCardProps) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 sm:p-8">
      <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
        About the Creator
      </h2>

      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start">
        <div
          className={cn(
            "flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-md",
            creator.avatarColor,
          )}
        >
          {creator.initials}
        </div>

        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold text-slate-900">{creator.name}</h3>
            {creator.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                <BadgeCheck className="h-3.5 w-3.5" />
                Verified Creator
              </span>
            )}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            {creator.bio}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-4">
            <div className="rounded-xl bg-slate-50 px-4 py-3 text-center ring-1 ring-slate-100">
              <p className="text-lg font-bold text-slate-900">
                {creator.productCount}
              </p>
              <p className="text-xs text-slate-500">Products</p>
            </div>
            <div className="rounded-xl bg-slate-50 px-4 py-3 text-center ring-1 ring-slate-100">
              <p className="flex items-center justify-center gap-1 text-lg font-bold text-slate-900">
                {creator.averageRating}
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              </p>
              <p className="text-xs text-slate-500">Avg Rating</p>
            </div>
            <div className="rounded-xl bg-slate-50 px-4 py-3 text-center ring-1 ring-slate-100">
              <p className="text-lg font-bold text-slate-900">
                {creator.followers.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500">Followers</p>
            </div>
          </div>

          <Button variant="outline" className="mt-5" comingSoon>
            View Creator
          </Button>
        </div>
      </div>
    </section>
  );
}
