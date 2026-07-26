import type { Metadata } from "next";
import { CreatorDashboard } from "@/components/dashboard/CreatorDashboard";

export const metadata: Metadata = {
  title: "Creator Dashboard",
  description: "Manage your digital products, sales, and earnings.",
};

export default function CreatorDashboardPage() {
  return (
    <main>
      <CreatorDashboard />
    </main>
  );
}
