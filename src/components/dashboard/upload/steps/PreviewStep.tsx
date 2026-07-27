import { BadgeCheck, Star } from "lucide-react";
import { PRODUCT_CATEGORIES } from "@/lib/creator/constants";
import { getMockUser } from "@/lib/mockAuth";
import type { ProductDraft } from "@/types/product";
import { cn } from "@/lib/utils";
import { pickCoverGradient } from "@/lib/creator/constants";

type PreviewStepProps = {
  data: ProductDraft;
};

function categoryLabel(value: string): string {
  return PRODUCT_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

export function PreviewStep({ data }: PreviewStepProps) {
  const user = typeof window !== "undefined" ? getMockUser() : null;
  const creatorName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.firstName
    : "Creator";
  const gradient =
    data.coverGradient ?? pickCoverGradient(data.title ?? "preview");

  const displayPrice = data.isFree
    ? "Free"
    : data.discountPrice && data.discountPrice > 0
      ? `$${data.discountPrice}`
      : `$${data.price ?? 0}`;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          Marketplace Preview
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          This is how customers will see your product listing.
        </p>
      </div>

      <div className="sm-card overflow-hidden p-0">
        <div className="relative aspect-[16/10] bg-gradient-to-br">
          {data.coverImageDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={data.coverImageDataUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className={cn("h-full w-full bg-gradient-to-br", gradient)} />
          )}
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 backdrop-blur-sm">
            {categoryLabel(data.category ?? "business")}
          </span>
        </div>

        <div className="p-6">
          <h3 className="text-2xl font-bold text-foreground">
            {data.title || "Product Title"}
          </h3>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
            {creatorName}
            <BadgeCheck className="h-4 w-4 text-brand-500" />
          </p>

          <div className="mt-3 flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className="h-4 w-4 fill-slate-200 text-slate-200"
              />
            ))}
            <span className="ml-1 text-sm text-slate-400">New listing</span>
          </div>

          <p className="mt-4 text-3xl font-bold text-foreground">
            {displayPrice}
            {!data.isFree &&
              data.discountPrice &&
              data.discountPrice > 0 &&
              data.price && (
                <span className="ml-2 text-lg font-normal text-slate-400 line-through">
                  ${data.price}
                </span>
              )}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {data.shortDescription || "Short description will appear here."}
          </p>

          {(data.tags ?? []).length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {data.tags!.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-800"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {(data.learningOutcomes ?? []).filter(Boolean).length > 0 && (
            <ul className="mt-6 space-y-2 border-t border-border pt-4">
              {data.learningOutcomes!
                .filter(Boolean)
                .slice(0, 4)
                .map((outcome, i) => (
                  <li key={i} className="flex gap-2 text-sm text-slate-600">
                    <span className="text-brand-600">✓</span>
                    {outcome}
                  </li>
                ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
