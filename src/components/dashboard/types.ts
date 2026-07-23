export type TrendDirection = "up" | "down";

export type StatCardData = {
  id: string;
  label: string;
  value: string;
  trend: string;
  direction: TrendDirection;
};

export type CreatorGuide = {
  id: string;
  title: string;
  category: string;
  price: number;
  sales: number;
  revenue: number;
  rating: number;
  status: "Published" | "Draft" | "Archived";
  coverGradient: string;
};

export type RecentSale = {
  id: string;
  buyer: string;
  guide: string;
  date: string;
  amount: number;
  affiliate: string | null;
  status: "Completed" | "Pending" | "Refunded";
};

export type AffiliateMetric = {
  id: string;
  name: string;
  commissionPaid: number;
  clicks: number;
  conversions: number;
  conversionRate: number;
  bestGuide: string;
};

export type Notification = {
  id: string;
  message: string;
  time: string;
  type: "success" | "info" | "payment" | "milestone";
};

export type DraftGuide = {
  id: string;
  title: string;
  category: string;
  lastEdited: string;
  progress: number;
  coverGradient: string;
};

export type PayoutInfo = {
  availableBalance: number;
  pendingBalance: number;
  nextPayoutDate: string;
};

export type CreatorProfile = {
  name: string;
  initials: string;
  avatarColor: string;
};
