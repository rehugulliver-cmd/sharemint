import type {
  BrowseFilters,
  BrowseGuide,
  PriceRange,
  SortOption,
} from "@/types/browse";

function matchesPriceRange(price: number, range: PriceRange): boolean {
  switch (range) {
    case "free":
      return price === 0;
    case "under-20":
      return price > 0 && price < 20;
    case "20-50":
      return price >= 20 && price <= 50;
    case "50-100":
      return price > 50 && price <= 100;
    case "100-plus":
      return price > 100;
    default:
      return true;
  }
}

function matchesSearch(guide: BrowseGuide, search: string): boolean {
  if (!search.trim()) return true;
  const q = search.toLowerCase();
  return (
    guide.title.toLowerCase().includes(q) ||
    guide.description.toLowerCase().includes(q) ||
    guide.author.toLowerCase().includes(q) ||
    guide.category.toLowerCase().includes(q)
  );
}

export function filterGuides(
  guides: BrowseGuide[],
  filters: BrowseFilters,
): BrowseGuide[] {
  return guides.filter((guide) => {
    if (!matchesSearch(guide, filters.search)) return false;

    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(guide.category)
    ) {
      return false;
    }

    if (filters.priceRanges.length > 0) {
      const matchesAny = filters.priceRanges.some((range) =>
        matchesPriceRange(guide.price, range),
      );
      if (!matchesAny) return false;
    }

    if (filters.minRating !== null && guide.rating < filters.minRating) {
      return false;
    }

    if (
      filters.difficulties.length > 0 &&
      !filters.difficulties.includes(guide.difficulty)
    ) {
      return false;
    }

    if (
      filters.languages.length > 0 &&
      !filters.languages.includes(guide.language)
    ) {
      return false;
    }

    if (filters.creatorVerified && !guide.creatorVerified) return false;
    if (filters.affiliateAvailable && !guide.affiliateAvailable) return false;

    return true;
  });
}

export function sortGuides(
  guides: BrowseGuide[],
  sort: SortOption,
): BrowseGuide[] {
  const sorted = [...guides];

  switch (sort) {
    case "newest":
      return sorted.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    case "most-popular":
      return sorted.sort((a, b) => b.reviewCount - a.reviewCount);
    case "highest-rated":
      return sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case "price-low-high":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-high-low":
      return sorted.sort((a, b) => b.price - a.price);
    case "best-selling":
      return sorted.sort((a, b) => b.salesCount - a.salesCount);
    default:
      return sorted;
  }
}

export function paginateGuides<T>(items: T[], page: number, perPage: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * perPage;
  return {
    items: items.slice(start, start + perPage),
    totalPages,
    currentPage: safePage,
    totalItems: items.length,
  };
}

export function countActiveFilters(filters: BrowseFilters): number {
  let count = 0;
  if (filters.categories.length > 0) count++;
  if (filters.priceRanges.length > 0) count++;
  if (filters.minRating !== null) count++;
  if (filters.difficulties.length > 0) count++;
  if (filters.languages.length > 0) count++;
  if (filters.creatorVerified) count++;
  if (filters.affiliateAvailable) count++;
  return count;
}
