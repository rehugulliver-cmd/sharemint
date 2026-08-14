"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SearchBar } from "@/components/browse/SearchBar";
import { CategoryChips } from "@/components/browse/CategoryChips";
import { QUICK_CATEGORIES } from "@/types/browse";

const SEARCH_DEBOUNCE_MS = 400;

type BrowseHeroProps = {
  initialSearch: string;
  initialCategory: string | null;
};

/**
 * Owns the marketplace search + quick-category UI. Both write to the URL
 * (via `router.push`, debounced for search) rather than local component
 * state, so `/browse` stays a server-rendered, filterable, shareable page —
 * this is the only client-side island on the hero.
 */
export function BrowseHero({ initialSearch, initialCategory }: BrowseHeroProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(initialSearch);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSearchValue(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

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

  function handleSearchChange(value: string) {
    setSearchValue(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      pushParams({ q: value.trim() || null });
    }, SEARCH_DEBOUNCE_MS);
  }

  function handleCategoryToggle(category: string) {
    pushParams({ category: initialCategory === category ? null : category });
  }

  return (
    <section className="sm-hero-mesh relative overflow-hidden border-b border-brand-100/60">
      <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-brand-200/25 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-teal-200/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="sm-text-eyebrow">ShareMint marketplace</p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Discover digital guides{" "}
            <span className="sm-gradient-text">from creators</span>
          </h1>
          <p className="mt-4 text-lg text-slate-600 sm:text-xl">
            Browse published ShareMint guides. Search by topic, filter by category,
            and open any guide to learn more.
          </p>

          <div className="mt-8 flex justify-center">
            <label htmlFor="marketplace-search" className="sr-only">
              Search guides, topics or creators
            </label>
            <SearchBar
              id="marketplace-search"
              value={searchValue}
              onChange={handleSearchChange}
            />
          </div>

          <CategoryChips
            categories={QUICK_CATEGORIES}
            selected={initialCategory ? [initialCategory] : []}
            onToggle={handleCategoryToggle}
            className="mt-8"
          />
        </div>
      </div>
    </section>
  );
}
