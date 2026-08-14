export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export type SortOption =
  | "newest"
  | "price-low-high"
  | "price-high-low"
  | "title-az";

export type BrowseGuide = {
  id: string;
  /** Product detail slug — omit until a detail page exists */
  slug?: string | null;
  title: string;
  description: string;
  author: string;
  authorInitials: string;
  authorColor: string;
  price: number;
  currency: string;
  category: string;
  rating: number;
  reviewCount: number;
  coverGradient: string;
  /** Real uploaded thumbnail — falls back to `coverGradient` when absent. */
  coverImageUrl?: string | null;
  difficulty: Difficulty;
  language: string;
  creatorVerified: boolean;
  affiliateAvailable: boolean;
  isBestseller: boolean;
  salesCount: number;
  createdAt: string;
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

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "price-low-high", label: "Price: Low to High" },
  { value: "price-high-low", label: "Price: High to Low" },
  { value: "title-az", label: "Title: A–Z" },
];

export const GUIDES_PER_PAGE = 12;
