import { Upload, Share2, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type HowItWorksStep = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  step: number;
};

export const howItWorksSteps: HowItWorksStep[] = [
  {
    id: "upload",
    step: 1,
    title: "Upload a Guide",
    description:
      "Create and publish your premium digital guide with rich formatting, cover art, and flexible pricing.",
    icon: Upload,
  },
  {
    id: "promote",
    step: 2,
    title: "Affiliates Promote",
    description:
      "Partner with affiliates who share your guide with their audience and earn commission on every sale.",
    icon: Share2,
  },
  {
    id: "paid",
    step: 3,
    title: "Everyone Gets Paid",
    description:
      "Creators, affiliates, and the platform split revenue automatically — transparent and instant payouts.",
    icon: Wallet,
  },
];
