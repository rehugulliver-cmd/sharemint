import type { Metadata } from "next";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { requireUser } from "@/lib/profile";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { ORDER_STATUS } from "@/lib/commerce/orderStatus";

export const metadata: Metadata = {
  title: "Checkout cancelled",
};

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ order_id?: string }>;
};

/**
 * Cancel return URL. Does not create a paid purchase.
 * Pending orders are cancelled via service role after ownership check.
 */
export default async function CheckoutCancelPage({ searchParams }: PageProps) {
  const user = await requireUser();
  const params = await searchParams;
  const orderId = params.order_id?.trim() || null;

  if (orderId && isAdminClientConfigured()) {
    const admin = createAdminClient();
    await admin
      .from("orders")
      .update({ status: ORDER_STATUS.CANCELLED })
      .eq("id", orderId)
      .eq("buyer_id", user.id)
      .eq("status", ORDER_STATUS.PENDING);
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        <XCircle className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
        Payment cancelled
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        No purchase was completed. You have not been charged, and no guide
        access was granted.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button href="/browse">Back to Browse</Button>
        <Button href="/dashboard" variant="secondary">
          Go to dashboard
        </Button>
      </div>
    </main>
  );
}
