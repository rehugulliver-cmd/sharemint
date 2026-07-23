export type GuideAudience = {
  id: string;
  title: string;
  description: string;
  icon: string;
};

export type GuideReview = {
  id: string;
  name: string;
  rating: number;
  date: string;
  text: string;
  verifiedPurchase: boolean;
};

export type GuideCreator = {
  name: string;
  initials: string;
  avatarColor: string;
  verified: boolean;
  bio: string;
  productCount: number;
  averageRating: number;
  followers: number;
};

export type GuideMetadataInfo = {
  licenseType: string;
  lastUpdated: string;
  language: string;
  difficulty: string;
  pages: number;
  fileSize: string;
};

export type GuideDetail = {
  slug: string;
  title: string;
  category: string;
  price: number;
  rating: number;
  reviewCount: number;
  summary: string;
  description: string;
  coverGradient: string;
  thumbnailGradients: string[];
  isBestseller: boolean;
  affiliateAvailable: boolean;
  learningOutcomes: string[];
  audiences: GuideAudience[];
  includedItems: string[];
  creator: GuideCreator;
  reviews: GuideReview[];
  metadata: GuideMetadataInfo;
  relatedGuideIds: string[];
};
