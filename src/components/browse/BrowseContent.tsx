"use client";

import { useCallback, useMemo, useState } from "react";
import { browseGuides } from "@/data/browseGuides";
import {
  DEFAULT_FILTERS,
  GUIDES_PER_PAGE,
  type BrowseFilters,
  type SortOption,
} from "@/types/browse";
import {
  countActiveFilters,
  filterGuides,
  paginateGuides,
  sortGuides,
} from "@/lib/browseFilters";
import { BrowseHero } from "@/components/browse/BrowseHero";
import { FilterSidebar } from "@/components/browse/FilterSidebar";
import { GuideCard } from "@/components/browse/GuideCard";
import { SortDropdown } from "@/components/browse/SortDropdown";
import { Pagination } from "@/components/browse/Pagination";
import { EmptyState } from "@/components/browse/EmptyState";

export function BrowseContent() {
  const [filters, setFilters] = useState<BrowseFilters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortOption>("newest");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeFilterCount = countActiveFilters(filters);

  const processedGuides = useMemo(() => {
    const filtered = filterGuides(browseGuides, filters);
    return sortGuides(filtered, sort);
  }, [filters, sort]);

  const { items, totalPages, currentPage, totalItems } = useMemo(
    () => paginateGuides(processedGuides, page, GUIDES_PER_PAGE),
    [processedGuides, page],
  );

  const updateFilters = useCallback((next: BrowseFilters) => {
    setFilters(next);
    setPage(1);
  }, []);

  const handleSearchChange = useCallback(
    (search: string) => {
      updateFilters({ ...filters, search });
    },
    [filters, updateFilters],
  );

  const handleCategoryToggle = useCallback(
    (category: string) => {
      const categories = filters.categories.includes(category)
        ? filters.categories.filter((c) => c !== category)
        : [...filters.categories, category];
      updateFilters({ ...filters, categories });
    },
    [filters, updateFilters],
  );

  const handleSortChange = useCallback((next: SortOption) => {
    setSort(next);
    setPage(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setSort("newest");
    setPage(1);
  }, []);

  return (
    <>
      <BrowseHero
        search={filters.search}
        onSearchChange={handleSearchChange}
        selectedCategories={filters.categories}
        onCategoryToggle={handleCategoryToggle}
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex gap-8 lg:gap-10">
          <FilterSidebar
            filters={filters}
            onFiltersChange={updateFilters}
            sort={sort}
            onSortChange={handleSortChange}
            activeFilterCount={activeFilterCount}
            mobileOpen={mobileFiltersOpen}
            onMobileClose={() => setMobileFiltersOpen(false)}
            onMobileOpen={() => setMobileFiltersOpen(true)}
          />

          <div className="min-w-0 flex-1">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <p className="text-sm text-slate-500">
                  Showing{" "}
                  <span className="font-semibold text-slate-900">
                    {totalItems}
                  </span>{" "}
                  {totalItems === 1 ? "guide" : "guides"}
                </p>
              </div>
              <SortDropdown value={sort} onChange={handleSortChange} />
            </div>

            {items.length === 0 ? (
              <EmptyState onClearFilters={handleClearFilters} />
            ) : (
              <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {items.map((guide) => (
                    <GuideCard key={guide.id} guide={guide} />
                  ))}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setPage}
                  className="mt-12"
                />
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
