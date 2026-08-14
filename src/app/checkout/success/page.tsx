import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/profile";
import { ORDER_STATUS } from "@/lib/commerce/orderStatus";
import {
  CHECKOUT_SUCCESS_PATH,
  DASHBOARD_PURCHASES_PATH,
} from "@/lib/routes";

export const metadata: Metadata = {
  title: "Checkout",
};

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ session_id?: string; order_id?: string }>;
};

/**
 * Success return URL from Stripe. Never treats browser arrival as payment proof —
 * displays state from the buyer's own order row.
 */
export default async function CheckoutSuccessPage({ searchParams }: PageProps) {
  const user = await requireUser();
  const params = await searchParams;
  const sessionId = params.session_id?.trim() || null;
  const orderIdParam = params.order_id?.trim() || null;

  const supabase = await createClient();

  let order: {
    id: string;
    status: string;
    total_cents: number;
    currency: string;
  } | null = null;

  if (sessionId) {
    const { data } = await supabase
      .from("orders")
      .select("id, status, total_cents, currency")
      .eq("buyer_id", user.id)
      .eq("stripe_checkout_session_id", sessionId)
      .maybeSingle();
    order = data;
  } else if (orderIdParam) {
    const { data } = await supabase
      .from("orders")
      .select("id, status, total_cents, currency")
      .eq("buyer_id", user.id)
      .eq("id", orderIdParam)
      .maybeSingle();
    order = data;
  }

  const isPaid = order?.status === ORDER_STATUS.PAID;
  const isPending = order?.status === ORDER_STATUS.PENDING;

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      {isPaid ? (
        <>
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
            Purchase complete
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Payment is confirmed. Your guide is ready in My Purchases.
          </p>
        </>
      ) : isPending ? (
        <>
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <LoaderCircle className="h-8 w-8 animate-spin" aria-hidden="true" />
          </div>
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
            Payment processing
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            We&apos;re confirming your payment with Stripe. This page does not
            mark the order paid by itself — access unlocks once the webhook
            confirms payment. Refresh shortly or check My Purchases.
          </p>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Checking your order
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            We couldn&apos;t match this return URL to a confirmed purchase yet.
            If you just paid, wait a moment and open My Purchases.
          </p>
        </>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button href={DASHBOARD_PURCHASES_PATH}>View My Purchases</Button>
        <Button href="/browse" variant="secondary">
          Continue browsing
        </Button>
      </div>

      {isPending && sessionId ? (
        <p className="mt-6 text-xs text-slate-400">
          <Link
            href={`${CHECKOUT_SUCCESS_PATH}?session_id=${encodeURIComponent(sessionId)}`}
            className="underline hover:text-slate-600"
          >
            Refresh status
          </Link>
        </p>
      ) : null}
    </main>
  );
}
