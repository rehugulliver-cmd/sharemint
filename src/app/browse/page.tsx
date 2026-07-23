import type { Metadata } from "next";
import { BrowseContent } from "@/components/browse/BrowseContent";

export const metadata: Metadata = {
  title: "Browse Guides — GuideMarket",
  description:
    "Discover thousands of premium digital guides across business, AI, marketing, finance, and more.",
};

export default function BrowsePage() {
  return (
    <main className="min-h-screen bg-slate-50/50">
      <BrowseContent />
    </main>
  );
}
