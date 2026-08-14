import { Calendar } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatGuideDate } from "@/lib/guides/format";
import { getInitials } from "@/lib/utils";
import { cn } from "@/lib/utils";

type PublicGuideHeroInfoProps = {
  title: string;
  shortDescription: string | null;
  category: string | null;
  creatorName: string;
  publishedAt: string | null;
  className?: string;
};

export function PublicGuideHeroInfo({
  title,
  shortDescription,
  category,
  creatorName,
  publishedAt,
  className,
}: PublicGuideHeroInfoProps) {
  return (
    <header className={cn("space-y-5", className)}>
      <Badge variant="published">{category ?? "Uncategorised"}</Badge>

      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
        {title}
      </h1>

      {shortDescription && (
        <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          {shortDescription}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-white shadow-sm"
            aria-hidden="true"
          >
            {getInitials(creatorName)}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{creatorName}</p>
            <p className="text-xs text-slate-500">Creator</p>
          </div>
        </div>

        {publishedAt && (
          <>
            <span className="hidden h-8 w-px bg-slate-200 sm:block" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
              <Calendar className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Published {formatGuideDate(publishedAt)}
            </span>
          </>
        )}
      </div>

      <p className="text-sm text-slate-500">
        A digital guide available through ShareMint. The PDF remains private until
        purchasing is available.
      </p>
    </header>
  );
}
