import {
  BadgeDollarSign,
  Globe,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type Benefit = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export const benefits: Benefit[] = [
  {
    id: "revenue",
    title: "Multiple Revenue Streams",
    description:
      "Sell directly, recruit affiliates, and earn recurring income from your knowledge products.",
    icon: BadgeDollarSign,
  },
  {
    id: "global",
    title: "Global Marketplace",
    description:
      "Reach buyers worldwide with instant digital delivery and multi-currency support.",
    icon: Globe,
  },
  {
    id: "trust",
    title: "Secure Transactions",
    description:
      "Protected payments, verified reviews, and fraud prevention built into every sale.",
    icon: ShieldCheck,
  },
  {
    id: "quality",
    title: "Premium Quality",
    description:
      "Curated guides from expert creators — every listing meets our quality standards.",
    icon: Sparkles,
  },
  {
    id: "analytics",
    title: "Real-Time Analytics",
    description:
      "Track sales, affiliate performance, and audience insights from a single dashboard.",
    icon: TrendingUp,
  },
  {
    id: "community",
    title: "Creator Community",
    description:
      "Connect with fellow creators, share strategies, and grow together on the platform.",
    icon: Users,
  },
];
