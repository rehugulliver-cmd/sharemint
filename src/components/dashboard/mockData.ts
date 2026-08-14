import type {
  AffiliateMetric,
  CreatorProfile,
  Notification,
  PayoutInfo,
  RecentSale,
  StatCardData,
} from "./types";

export const creatorProfile: CreatorProfile = {
  name: "Sarah",
  initials: "SC",
  avatarColor: "bg-brand-500",
};

export const dashboardStats: StatCardData[] = [
  {
    id: "revenue",
    label: "Total Revenue",
    value: "$18,420",
    trend: "12%",
    direction: "up",
  },
  {
    id: "sales",
    label: "Total Sales",
    value: "742",
    trend: "8%",
    direction: "up",
  },
  {
    id: "guides",
    label: "Published Guides",
    value: "18",
    trend: "2",
    direction: "up",
  },
  {
    id: "affiliate",
    label: "Affiliate Sales",
    value: "263",
    trend: "4%",
    direction: "down",
  },
];

export const recentSales: RecentSale[] = [
  {
    id: "s1",
    buyer: "Marcus Webb",
    guide: "AI Prompt Engineering Masterclass",
    date: "Jul 23, 2026",
    amount: 39,
    affiliate: "Alex Turner",
    status: "Completed",
  },
  {
    id: "s2",
    buyer: "Priya Sharma",
    guide: "The Complete SaaS Launch Playbook",
    date: "Jul 23, 2026",
    amount: 49,
    affiliate: null,
    status: "Completed",
  },
  {
    id: "s3",
    buyer: "James Okonkwo",
    guide: "Instagram Growth Blueprint 2026",
    date: "Jul 22, 2026",
    amount: 34,
    affiliate: "Luna Martinez",
    status: "Completed",
  },
  {
    id: "s4",
    buyer: "Emily Watson",
    guide: "Freelance Pricing & Client Mastery",
    date: "Jul 22, 2026",
    amount: 44,
    affiliate: null,
    status: "Pending",
  },
  {
    id: "s5",
    buyer: "David Kim",
    guide: "The Complete SaaS Launch Playbook",
    date: "Jul 21, 2026",
    amount: 49,
    affiliate: "Mia Rodriguez",
    status: "Completed",
  },
];

export const affiliateMetrics: AffiliateMetric[] = [
  {
    id: "a1",
    name: "Alex Turner",
    commissionPaid: 1240,
    clicks: 8420,
    conversions: 86,
    conversionRate: 1.02,
    bestGuide: "AI Prompt Engineering Masterclass",
  },
  {
    id: "a2",
    name: "Mia Rodriguez",
    commissionPaid: 980,
    clicks: 6150,
    conversions: 64,
    conversionRate: 1.04,
    bestGuide: "The Complete SaaS Launch Playbook",
  },
  {
    id: "a3",
    name: "Luna Martinez",
    commissionPaid: 620,
    clicks: 4280,
    conversions: 41,
    conversionRate: 0.96,
    bestGuide: "Instagram Growth Blueprint 2026",
  },
];

export const payoutInfo: PayoutInfo = {
  availableBalance: 2840,
  pendingBalance: 1260,
  nextPayoutDate: "August 1, 2026",
};

export const dashboardNotifications: Notification[] = [
  {
    id: "n1",
    message: "Your guide reached #1 in AI.",
    time: "2 hours ago",
    type: "milestone",
  },
  {
    id: "n2",
    message: "A new affiliate joined your program.",
    time: "5 hours ago",
    type: "info",
  },
  {
    id: "n3",
    message: "Payment received — $49.00",
    time: "Yesterday",
    type: "payment",
  },
  {
    id: "n4",
    message: "Guide approved: Instagram Growth Blueprint 2026",
    time: "2 days ago",
    type: "success",
  },
];

export const sidebarNav = [
  { id: "overview", label: "Overview", icon: "LayoutDashboard" },
  { id: "guides", label: "My Guides", icon: "BookOpen" },
  { id: "sales", label: "Sales", icon: "ShoppingBag" },
  { id: "affiliates", label: "Affiliates", icon: "Users" },
  { id: "payouts", label: "Payouts", icon: "Wallet" },
  { id: "analytics", label: "Analytics", icon: "BarChart3" },
] as const;

export const quickActions = [
  { id: "upload", label: "Upload New Guide", icon: "Upload" },
  { id: "store", label: "View Store", icon: "Store" },
  { id: "affiliate", label: "Affiliate Program", icon: "Share2" },
  { id: "analytics", label: "Analytics", icon: "LineChart" },
  { id: "withdraw", label: "Withdraw Earnings", icon: "Banknote" },
] as const;
