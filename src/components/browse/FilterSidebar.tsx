"use client";

import { X, SlidersHorizontal } from "lucide-react";
import type { BrowseFilters, SortOption } from "@/types/browse";
import {
  ALL_CATEGORIES,
  DIFFICULTY_OPTIONS,
  LANGUAGE_OPTIONS,
  PRICE_RANGE_OPTIONS,
  RATING_OPTIONS,
} from "@/types/browse";
import { cn } from "@/lib/utils";

type FilterSidebarProps = {
  filters: BrowseFilters;
  onFiltersChange: (filters: BrowseFilters) => void;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  activeFilterCount: number;
  mobileOpen: boolean;
  onMobileClose: () => void;
  onMobileOpen: () => void;
};

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-slate-100 py-5 last:border-b-0">
      <h3 className="mb-3 text-sm font-semibold text-slate-900">{title}</h3>
      {children}
    </div>
  );
}

function CheckboxItem({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg py-1.5 text-sm text-slate-600 transition-colors hover:text-slate-900">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
      />
      {label}
    </label>
  );
}

function ToggleItem({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-lg py-1.5">
      <span className="text-sm text-slate-600">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={cn(
          "relative h-6 w-11 rounded-full transition-colors duration-200",
          checked ? "bg-indigo-600" : "bg-slate-200",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200",
            checked && "translate-x-5",
          )}
        />
      </button>
    </label>
  );
}

function SidebarContent({
  filters,
  onFiltersChange,
  sort,
  onSortChange,
}: Pick<
  FilterSidebarProps,
  "filters" | "onFiltersChange" | "sort" | "onSortChange"
>) {
  function toggleArrayItem<T>(arr: T[], item: T): T[] {
    return arr.includes(item)
      ? arr.filter((i) => i !== item)
      : [...arr, item];
  }

  return (
    <div className="divide-y divide-slate-100">
      <FilterSection title="Quick Sort">
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onSortChange("newest")}
            className={cn(
              "rounded-lg px-3 py-2 text-left text-sm transition-colors",
              sort === "newest"
                ? "bg-indigo-50 font-medium text-indigo-600"
                : "text-slate-600 hover:bg-slate-50",
            )}
          >
            Newest
          </button>
          <button
            type="button"
            onClick={() => onSortChange("best-selling")}
            className={cn(
              "rounded-lg px-3 py-2 text-left text-sm transition-colors",
              sort === "best-selling"
                ? "bg-indigo-50 font-medium text-indigo-600"
                : "text-slate-600 hover:bg-slate-50",
            )}
          >
            Best Selling
          </button>
        </div>
      </FilterSection>

      <FilterSection title="Categories">
        <div className="max-h-48 space-y-0.5 overflow-y-auto pr-1">
          {ALL_CATEGORIES.map((cat) => (
            <CheckboxItem
              key={cat}
              label={cat}
              checked={filters.categories.includes(cat)}
              onChange={() =>
                onFiltersChange({
                  ...filters,
                  categories: toggleArrayItem(filters.categories, cat),
                })
              }
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Price">
        <div className="space-y-0.5">
          {PRICE_RANGE_OPTIONS.map((opt) => (
            <CheckboxItem
              key={opt.value}
              label={opt.label}
              checked={filters.priceRanges.includes(opt.value)}
              onChange={() =>
                onFiltersChange({
                  ...filters,
                  priceRanges: toggleArrayItem(filters.priceRanges, opt.value),
                })
              }
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Rating">
        <div className="space-y-0.5">
          {RATING_OPTIONS.map((rating) => (
            <CheckboxItem
              key={rating}
              label={`${rating}+ stars`}
              checked={filters.minRating === rating}
              onChange={() =>
                onFiltersChange({
                  ...filters,
                  minRating: filters.minRating === rating ? null : rating,
                })
              }
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Difficulty">
        <div className="space-y-0.5">
          {DIFFICULTY_OPTIONS.map((diff) => (
            <CheckboxItem
              key={diff}
              label={diff}
              checked={filters.difficulties.includes(diff)}
              onChange={() =>
                onFiltersChange({
                  ...filters,
                  difficulties: toggleArrayItem(filters.difficulties, diff),
                })
              }
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Language">
        <div className="space-y-0.5">
          {LANGUAGE_OPTIONS.map((lang) => (
            <CheckboxItem
              key={lang}
              label={lang}
              checked={filters.languages.includes(lang)}
              onChange={() =>
                onFiltersChange({
                  ...filters,
                  languages: toggleArrayItem(filters.languages, lang),
                })
              }
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="More Filters">
        <div className="space-y-2">
          <ToggleItem
            label="Creator Verified"
            checked={filters.creatorVerified}
            onChange={() =>
              onFiltersChange({
                ...filters,
                creatorVerified: !filters.creatorVerified,
              })
            }
          />
          <ToggleItem
            label="Affiliate Available"
            checked={filters.affiliateAvailable}
            onChange={() =>
              onFiltersChange({
                ...filters,
                affiliateAvailable: !filters.affiliateAvailable,
              })
            }
          />
        </div>
      </FilterSection>
    </div>
  );
}

export function FilterSidebar({
  filters,
  onFiltersChange,
  sort,
  onSortChange,
  activeFilterCount,
  mobileOpen,
  onMobileClose,
  onMobileOpen,
}: FilterSidebarProps) {
  return (
    <>
      <button
        type="button"
        onClick={onMobileOpen}
        className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-slate-200 transition-all hover:bg-slate-50 lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" />
        Filters
        {activeFilterCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-xs font-bold text-white">
            {activeFilterCount}
          </span>
        )}
      </button>

      <aside className="hidden w-64 shrink-0 lg:block xl:w-72">
        <div className="sticky top-24 rounded-2xl bg-white p-5 shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
          <h2 className="mb-1 text-lg font-bold text-slate-900">Filters</h2>
          <p className="mb-4 text-sm text-slate-500">
            Refine your search results
          </p>
          <SidebarContent
            filters={filters}
            onFiltersChange={onFiltersChange}
            sort={sort}
            onSortChange={onSortChange}
          />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
            onClick={onMobileClose}
          />
          <div className="absolute inset-y-0 left-0 flex w-full max-w-sm flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-lg font-bold text-slate-900">Filters</h2>
              <button
                type="button"
                onClick={onMobileClose}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5">
              <SidebarContent
                filters={filters}
                onFiltersChange={onFiltersChange}
                sort={sort}
                onSortChange={onSortChange}
              />
            </div>
            <div className="border-t border-slate-100 p-4">
              <button
                type="button"
                onClick={onMobileClose}
                className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
              >
                Show Results
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
