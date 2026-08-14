import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowseHero } from "@/components/browse/BrowseHero";
import { MarketplaceToolbar } from "@/components/browse/MarketplaceToolbar";
import { GuideCard } from "@/components/browse/GuideCard";
import { EmptyState } from "@/components/browse/EmptyState";
import { Pagination } from "@/components/browse/Pagination";
import { getPublishedGuides } from "@/lib/guides/service";
import { toBrowseGuide } from "@/lib/guides/mappers";
import { ALL_CATEGORIES, GUIDES_PER_PAGE, type SortOption } from "@/types/browse";

export const metadata: Metadata = {
  title: "Browse Guides",
  description:
    "Discover digital guides from creators on ShareMint. Search, filter, and explore published guides.",
};

type SearchParamValue = string | string[] | undefined;

type PageProps = {
  searchParams: Promise<Record<string, SearchParamValue>>;
};

const VALID_SORTS: readonly SortOption[] = [
  "newest",
  "price-low-high",
  "price-high-low",
  "title-az",
];
const ALL_CATEGORY_SET: readonly string[] = ALL_CATEGORIES;

function firstValue(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseSort(value: string | undefined): SortOption {
  return VALID_SORTS.includes(value as SortOption) ? (value as SortOption) : "newest";
}

function parseCategory(value: string | undefined): string | null {
  if (!value) return null;
  return ALL_CATEGORY_SET.includes(value) ? value : null;
}

export default async function BrowsePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const search = firstValue(params.q)?.trim() ?? "";
  const category = parseCategory(firstValue(params.category));
  const sort = parseSort(firstValue(params.sort));
  const requestedPage = Math.max(1, Math.trunc(Number(firstValue(params.page))) || 1);

  function buildHref(overrides: Record<string, string | number | null>): string {
    const next = new URLSearchParams();
    if (search) next.set("q", search);
    if (category) next.set("category", category);
    if (sort !== "newest") next.set("sort", sort);
    for (const [key, value] of Object.entries(overrides)) {
      if (value === null) next.delete(key);
      else next.set(key, String(value));
    }
    const query = next.toString();
    return query ? `/browse?${query}` : "/browse";
  }

  let result: Awaited<ReturnType<typeof getPublishedGuides>> | null = null;
  let loadError = false;

  try {
    result = await getPublishedGuides({
      search: search || undefined,
      category,
      sort,
      page: requestedPage,
      perPage: GUIDES_PER_PAGE,
    });
  } catch {
    loadError = true;
  }

  const hasFilters = Boolean(search || category || sort !== "newest");

  return (
    <main className="min-h-screen bg-background-secondary">
      <Suspense fallback={null}>
        <BrowseHero initialSearch={search} initialCategory={category} />
      </Suspense>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loadError || !result ? (
          <EmptyState
            title="Something went wrong"
            message="We couldn't load the marketplace right now. Please refresh the page or try again shortly."
            clearHref={hasFilters ? "/browse" : undefined}
          />
        ) : (
          <MarketplaceResults
            guides={result.guides}
            creatorNames={result.creatorNames}
            total={result.total}
            currentPage={result.page}
            totalPages={result.totalPages}
            category={category}
            sort={sort}
            search={search}
            hasFilters={hasFilters}
            buildHref={buildHref}
          />
        )}
      </section>
    </main>
  );
}

type MarketplaceResultsProps = {
  guides: Awaited<ReturnType<typeof getPublishedGuides>>["guides"];
  creatorNames: Record<string, string>;
  total: number;
  currentPage: number;
  totalPages: number;
  category: string | null;
  sort: SortOption;
  search: string;
  hasFilters: boolean;
  buildHref: (overrides: Record<string, string | number | null>) => string;
};

function MarketplaceResults({
  guides,
  creatorNames,
  total,
  currentPage,
  totalPages,
  category,
  sort,
  search,
  hasFilters,
  buildHref,
}: MarketplaceResultsProps) {
  return (
    <>
      <Suspense fallback={null}>
        <MarketplaceToolbar
          category={category}
          sort={sort}
          totalItems={total}
          hasFilters={hasFilters}
        />
      </Suspense>

      {guides.length === 0 ? (
        <EmptyState
          title={
            search
              ? "No guides match your search"
              : category
                ? "No guides found in this category"
                : "No guides available yet"
          }
          message={
            search
              ? `We couldn't find any guides matching "${search}". Try a different search term or clear your filters.`
              : category
                ? "No published guides are in this category yet. Check back soon, or browse other categories."
                : "New guides are coming soon."
          }
          clearHref={hasFilters ? "/browse" : undefined}
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {guides.map((guide) => (
              <GuideCard
                key={guide.id}
                guide={toBrowseGuide(guide, creatorNames[guide.creator_id] ?? "Creator")}
              />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            buildHref={(p) => buildHref({ page: p === 1 ? null : p })}
            className="mt-12"
          />
        </>
      )}
    </>
  );
}
