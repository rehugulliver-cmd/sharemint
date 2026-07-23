"use client";

import { useState } from "react";
import {
  BadgeCheck,
  Download,
  Heart,
  Share2,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type PurchaseCardProps = {
  category: string;
  title: string;
  creatorName: string;
  creatorInitials: string;
  creatorColor: string;
  creatorVerified: boolean;
  rating: number;
  reviewCount: number;
  price: number;
  summary: string;
  affiliateAvailable: boolean;
  className?: string;
};

export function PurchaseCard({
  category,
  title,
  creatorName,
  creatorInitials,
  creatorColor,
  creatorVerified,
  rating,
  reviewCount,
  price,
  summary,
  affiliateAvailable,
  className,
}: PurchaseCardProps) {
  const [wishlisted, setWishlisted] = useState(false);

  return (
    <div
      className={cn(
        "rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 sm:p-8 lg:sticky lg:top-24",
        className,
      )}
    >
      <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
        {category}
      </span>

      <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
        {title}
      </h1>

      <div className="mt-4 flex items-center gap-3">
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white",
            creatorColor,
          )}
        >
          {creatorInitials}
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
            {creatorName}
            {creatorVerified && (
              <BadgeCheck className="h-4 w-4 text-indigo-500" />
            )}
          </p>
          <p className="text-xs text-slate-500">Creator</p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={cn(
                "h-4 w-4",
                i < Math.floor(rating)
                  ? "fill-amber-400 text-amber-400"
                  : "fill-slate-200 text-slate-200",
              )}
            />
          ))}
        </div>
        <span className="text-sm font-semibold text-slate-800">{rating}</span>
        <span className="text-sm text-slate-400">
          ({reviewCount.toLocaleString()} reviews)
        </span>
      </div>

      <p className="mt-6 text-3xl font-bold text-slate-900">${price}</p>

      <p className="mt-3 text-base leading-relaxed text-slate-600">{summary}</p>

      <div className="mt-6 space-y-3">
        <Button size="lg" className="w-full" comingSoon>
          Buy Now
        </Button>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            size="md"
            className="flex-1"
            onClick={() => setWishlisted((w) => !w)}
          >
            <Heart
              className={cn(
                "h-4 w-4",
                wishlisted && "fill-rose-500 text-rose-500",
              )}
            />
            {wishlisted ? "Saved" : "Wishlist"}
          </Button>
          <Button variant="secondary" size="md" className="flex-1">
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {affiliateAvailable && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
            <Users className="h-3.5 w-3.5" />
            Affiliate Available
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
          <Download className="h-3.5 w-3.5" />
          Instant Download
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          Secure Checkout
        </span>
      </div>
    </div>
  );
}
