"use client";

import Link from "next/link";
import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SortDropdown } from "@/components/browse/SortDropdown";
import { ALL_CATEGORIES, type SortOption } from "@/types/browse";

type MarketplaceToolbarProps = {
  category: string | null;
  sort: SortOption;
  totalItems: number;
  hasFilters: boolean;
};

/**
 * Result count + full category select + sort dropdown, all URL-param
 * driven. Kept separate from `BrowseHero`'s quick-category chips — this is
 * the "every category" control, chips are just a shortcut for the popular
 * ones — but both write the same `?category=` param, so they stay in sync.
 */
export function MarketplaceToolbar({
  category,
  sort,
  totalItems,
  hasFilters,
}: MarketplaceToolbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const pushParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value) params.delete(key);
        else params.set(key, value);
      }
      params.delete("page");
      const query = params.toString();
      router.push(query ? `${pathname}?${query}` : pathname);
    },
    [pathname, router, searchParams],
  );

  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-slate-500">
          Showing{" "}
          <span className="font-semibold text-slate-900">{totalItems}</span>{" "}
          {totalItems === 1 ? "guide" : "guides"}
        </p>

        <label htmlFor="marketplace-category" className="sr-only">
          Filter by category
        </label>
        <select
          id="marketplace-category"
          value={category ?? "All"}
          onChange={(e) =>
            pushParams({ category: e.target.value === "All" ? null : e.target.value })
          }
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        >
          <option value="All">All Categories</option>
          {ALL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {hasFilters && (
          <Link
            href="/browse"
            className="text-sm font-medium text-brand-600 transition-colors hover:text-brand-700 hover:underline"
          >
            Clear Filters
          </Link>
        )}
      </div>

      <SortDropdown
        value={sort}
        onChange={(next) => pushParams({ sort: next === "newest" ? null : next })}
      />
    </div>
  );
}
