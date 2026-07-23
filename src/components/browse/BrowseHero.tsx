import { SearchBar } from "@/components/browse/SearchBar";
import { CategoryChips } from "@/components/browse/CategoryChips";
import { QUICK_CATEGORIES } from "@/types/browse";

type BrowseHeroProps = {
  search: string;
  onSearchChange: (value: string) => void;
  selectedCategories: string[];
  onCategoryToggle: (category: string) => void;
};

export function BrowseHero({
  search,
  onSearchChange,
  selectedCategories,
  onCategoryToggle,
}: BrowseHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-indigo-50/80 via-white to-slate-50/50">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-indigo-200/30 blur-3xl" />
        <div className="absolute -right-24 top-10 h-72 w-72 rounded-full bg-purple-200/30 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Discover Digital{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Knowledge
            </span>
          </h1>
          <p className="mt-4 text-lg text-slate-600 sm:text-xl">
            Browse thousands of premium digital guides created by experts.
          </p>

          <div className="mt-8 flex justify-center">
            <SearchBar value={search} onChange={onSearchChange} />
          </div>

          <CategoryChips
            categories={QUICK_CATEGORIES}
            selected={selectedCategories}
            onToggle={onCategoryToggle}
            className="mt-8"
          />
        </div>
      </div>
    </section>
  );
}
