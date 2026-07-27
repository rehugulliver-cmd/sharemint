/** ShareMint creator product constants — centralised for future Supabase/Stripe config */

export const PRODUCT_CATEGORIES = [
  { value: "business", label: "Business" },
  { value: "ai", label: "AI" },
  { value: "marketing", label: "Marketing" },
  { value: "finance", label: "Finance" },
  { value: "productivity", label: "Productivity" },
  { value: "technology", label: "Technology" },
] as const;

export const FIELD_LIMITS = {
  title: 120,
  shortDescription: 200,
  fullDescription: 5000,
  targetAudience: 300,
  tag: 40,
  maxTags: 10,
  maxOutcomes: 8,
  outcome: 200,
} as const;

export const FILE_LIMITS = {
  cover: {
    maxBytes: 5 * 1024 * 1024,
    accept: "image/jpeg,image/png,image/webp",
    extensions: [".jpg", ".jpeg", ".png", ".webp"],
    label: "JPG, PNG, or WEBP",
  },
  digital: {
    maxBytes: 50 * 1024 * 1024,
    accept: "application/pdf",
    extensions: [".pdf"],
    label: "PDF",
  },
} as const;

/** Platform commission — configurable for Stripe Connect integration */
export const COMMISSION_CONFIG = {
  platformRate: 0.15,
  currency: "USD",
} as const;

export function calculateEarnings(price: number) {
  const platformCommission = price * COMMISSION_CONFIG.platformRate;
  const creatorEarnings = price - platformCommission;
  return {
    platformCommission: Math.round(platformCommission * 100) / 100,
    creatorEarnings: Math.round(creatorEarnings * 100) / 100,
  };
}

export const DEFAULT_COVER_GRADIENTS = [
  "from-brand-500 via-brand-600 to-teal-400",
  "from-brand-600 via-brand-700 to-brand-900",
  "from-teal-500 via-brand-500 to-lime-400",
  "from-brand-400 via-teal-400 to-brand-600",
] as const;

export function pickCoverGradient(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return DEFAULT_COVER_GRADIENTS[Math.abs(hash) % DEFAULT_COVER_GRADIENTS.length];
}

export const STORAGE_KEYS = {
  products: "sharemint_creator_products",
  seeded: "sharemint_products_seeded",
} as const;
