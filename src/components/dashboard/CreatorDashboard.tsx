"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { productsApi } from "@/lib/api/products";
import type { CreatorProduct } from "@/types/product";
import { DashboardHeader } from "./DashboardHeader";
import { StatsGrid } from "./StatsGrid";
import { RecentSales } from "./RecentSales";
import { PendingPayouts } from "./PendingPayouts";
import { NotificationsPanel } from "./NotificationsPanel";
import { ProductSections } from "./ProductSections";
import { DashboardEmptyState } from "./DashboardEmptyState";
import {
  creatorProfile,
  dashboardNotifications,
  dashboardStats,
  payoutInfo,
  recentSales,
} from "./mockData";

export function CreatorDashboard() {
  const [products, setProducts] = useState<CreatorProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await productsApi.list();
      setProducts(list);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  const hasProducts = products.length > 0;

  return (
    <div className="bg-background-secondary">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <DashboardHeader profile={creatorProfile} />
        <StatsGrid stats={dashboardStats} />

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">My Products</h2>
            <p className="mt-1 text-sm text-slate-500">
              Create, manage, and publish your digital products.
            </p>
          </div>
          <Button href="/dashboard/creator/upload" size="lg">
            <Plus className="h-4 w-4" />
            Create New Product
          </Button>
        </div>

        {isLoading ? (
          <p className="mt-8 text-center text-sm text-slate-500">
            Loading products…
          </p>
        ) : !hasProducts ? (
          <DashboardEmptyState />
        ) : (
          <ProductSections products={products} onRefresh={refreshProducts} />
        )}

        <div className="mt-8 grid gap-8 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <RecentSales sales={recentSales} />
          </div>
          <div>
            <PendingPayouts payout={payoutInfo} />
            <NotificationsPanel notifications={dashboardNotifications} />
          </div>
        </div>
      </div>
    </div>
  );
}
