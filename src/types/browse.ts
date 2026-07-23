export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export type PriceRange = "free" | "under-20" | "20-50" | "50-100" | "100-plus";

export type SortOption =
  | "newest"
  | "most-popular"
  | "highest-rated"
  | "price-low-high"
  | "price-high-low"
  | "best-selling";

export type BrowseGuide = {
  id: string;
  title: string;
  description: string;
  author: string;
  authorInitials: string;
  authorColor: string;
  price: number;
  category: string;
  rating: number;
  reviewCount: number;
  coverGradient: string;
  difficulty: Difficulty;
  language: string;
  creatorVerified: boolean;
  affiliateAvailable: boolean;
  isBestseller: boolean;
  salesCount: number;
  createdAt: string;
};

export type BrowseFilters = {
  search: string;
  categories: string[];
  priceRanges: PriceRange[];
  minRating: number | null;
  difficulties: Difficulty[];
  languages: string[];
  creatorVerified: boolean;
  affiliateAvailable: boolean;
};

export const DEFAULT_FILTERS: BrowseFilters = {
  search: "",
  categories: [],
  priceRanges: [],
  minRating: null,
  difficulties: [],
  languages: [],
  creatorVerified: false,
  affiliateAvailable: false,
};

export const QUICK_CATEGORIES = [
  "Business",
  "AI",
  "Marketing",
  "Finance",
  "Health",
  "Education",
  "Technology",
  "Lifestyle",
  "Māori & Indigenous",
  "Productivity",
] as const;

export const ALL_CATEGORIES = [
  ...QUICK_CATEGORIES,
  "Prompt Engineering",
  "Social Media",
  "Real Estate",
  "Investing",
  "Fitness",
  "Cooking",
  "Photography",
  "Personal Finance",
  "Leadership",
] as const;

export const PRICE_RANGE_OPTIONS: { value: PriceRange; label: string }[] = [
  { value: "free", label: "Free" },
  { value: "under-20", label: "Under $20" },
  { value: "20-50", label: "$20–$50" },
  { value: "50-100", label: "$50–$100" },
  { value: "100-plus", label: "$100+" },
];

export const DIFFICULTY_OPTIONS: Difficulty[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
];

export const LANGUAGE_OPTIONS = [
  "English",
  "Māori",
  "Spanish",
  "French",
] as const;

export const RATING_OPTIONS = [4, 3, 2, 1] as const;

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "most-popular", label: "Most Popular" },
  { value: "highest-rated", label: "Highest Rated" },
  { value: "price-low-high", label: "Price: Low to High" },
  { value: "price-high-low", label: "Price: High to Low" },
  { value: "best-selling", label: "Best Selling" },
];

export const GUIDES_PER_PAGE = 12;
