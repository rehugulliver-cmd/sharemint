import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/Button";

type EmptyStateProps = {
  title?: string;
  message: string;
  /** Href to reset search/category (e.g. "/browse"). Omit to hide the action. */
  clearHref?: string;
};

export function EmptyState({
  title = "No guides found",
  message,
  clearHref,
}: EmptyStateProps) {
  return (
    <div
      className="sm-card flex flex-col items-center justify-center px-6 py-20 text-center"
      role="status"
    >
      <div className="relative mb-8">
        <div className="absolute -inset-6 rounded-full bg-brand-200/40 blur-2xl" />
        <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-100 to-brand-200 ring-1 ring-brand-200/60">
          <SearchX className="h-12 w-12 text-brand-600" strokeWidth={1.5} />
        </div>
      </div>

      <h3 className="text-2xl font-bold text-slate-900">{title}</h3>
      <p className="mt-3 max-w-md text-base leading-relaxed text-slate-500">
        {message}
      </p>

      {clearHref && (
        <Button href={clearHref} className="mt-8" size="lg">
          Clear Filters
        </Button>
      )}
    </div>
  );
}
