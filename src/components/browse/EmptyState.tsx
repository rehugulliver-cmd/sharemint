import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/Button";

type EmptyStateProps = {
  onClearFilters: () => void;
};

export function EmptyState({ onClearFilters }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl bg-white px-6 py-20 text-center shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
      <div className="relative mb-8">
        <div className="absolute -inset-4 rounded-full bg-indigo-100/60 blur-xl" />
        <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-100 to-purple-100">
          <SearchX className="h-12 w-12 text-indigo-400" strokeWidth={1.5} />
        </div>
      </div>

      <h3 className="text-2xl font-bold text-slate-900">No guides found.</h3>
      <p className="mt-3 max-w-md text-base leading-relaxed text-slate-500">
        We couldn&apos;t find any guides matching your search or filters. Try
        adjusting your criteria or browse all available guides.
      </p>

      <Button onClick={onClearFilters} className="mt-8" size="lg">
        Clear Filters
      </Button>
    </div>
  );
}
