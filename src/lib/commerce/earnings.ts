import { createClient } from "@/lib/supabase/server";
import { requireCreator } from "@/lib/profile";
import { type LedgerEntryStatus } from "./allocation";
import {
  summarizeCreatorLedger,
  type CreatorEarningsSummary,
} from "./earningsSummary";
import { getMinimumPayoutCents } from "./payoutConfig";
import { isStripeConfigured } from "@/lib/stripe/env";

export type { CreatorEarningsSummary } from "./earningsSummary";
export { summarizeCreatorLedger } from "./earningsSummary";

export type CreatorLedgerListItem = {
  id: string;
  entryType: string;
  status: LedgerEntryStatus;
  grossAmountCents: number;
  platformFeeCents: number;
  affiliateCommissionCents: number;
  creatorAmountCents: number;
  currency: string;
  availableAt: string | null;
  createdAt: string;
  guideTitle: string | null;
  orderId: string;
};

export async function getCreatorEarningsSummary(): Promise<CreatorEarningsSummary> {
  const currentUser = await requireCreator();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("financial_ledger")
    .select(
      "entry_type, status, gross_amount_cents, platform_fee_cents, affiliate_commission_cents, creator_amount_cents, currency",
    )
    .eq("creator_id", currentUser.id);

  if (error) {
    throw new Error("Failed to load earnings.");
  }

  return summarizeCreatorLedger(data ?? []);
}

export async function getCreatorLedgerEntries(
  limit = 50,
): Promise<CreatorLedgerListItem[]> {
  const currentUser = await requireCreator();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("financial_ledger")
    .select(
      `
      id,
      entry_type,
      status,
      gross_amount_cents,
      platform_fee_cents,
      affiliate_commission_cents,
      creator_amount_cents,
      currency,
      available_at,
      created_at,
      order_id,
      guide:guides(title)
    `,
    )
    .eq("creator_id", currentUser.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error("Failed to load ledger entries.");
  }

  return (data ?? []).map((row) => {
    const guideRaw = row.guide as
      | { title: string }
      | { title: string }[]
      | null;
    const guide = Array.isArray(guideRaw) ? guideRaw[0] : guideRaw;

    return {
      id: row.id,
      entryType: row.entry_type,
      status: row.status as LedgerEntryStatus,
      grossAmountCents: row.gross_amount_cents,
      platformFeeCents: row.platform_fee_cents,
      affiliateCommissionCents: row.affiliate_commission_cents,
      creatorAmountCents: row.creator_amount_cents,
      currency: row.currency,
      availableAt: row.available_at,
      createdAt: row.created_at,
      guideTitle: guide?.title ?? null,
      orderId: row.order_id,
    };
  });
}

export type CreatorPayoutListItem = {
  id: string;
  amountCents: number;
  currency: string;
  status: string;
  stripeTransferId: string | null;
  stripePayoutId: string | null;
  createdAt: string;
  paidAt: string | null;
};

export async function getCreatorPayoutHistory(): Promise<CreatorPayoutListItem[]> {
  const currentUser = await requireCreator();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("creator_payouts")
    .select(
      "id, amount_cents, currency, status, stripe_transfer_id, stripe_payout_id, created_at, paid_at",
    )
    .eq("creator_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Failed to load payout history.");
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    amountCents: row.amount_cents,
    currency: row.currency,
    status: row.status,
    stripeTransferId: row.stripe_transfer_id,
    stripePayoutId: row.stripe_payout_id,
    createdAt: row.created_at,
    paidAt: row.paid_at,
  }));
}

export type ConnectAccountSnapshot = {
  accountId: string | null;
  detailsSubmitted: boolean;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
};

export async function getCreatorConnectSnapshot(): Promise<ConnectAccountSnapshot> {
  const currentUser = await requireCreator();
  const supabase = await createClient();

  const { data } = await supabase
    .from("profiles")
    .select(
      "stripe_connect_account_id, stripe_connect_details_submitted, stripe_connect_charges_enabled, stripe_connect_payouts_enabled",
    )
    .eq("id", currentUser.id)
    .maybeSingle();

  return {
    accountId: data?.stripe_connect_account_id ?? null,
    detailsSubmitted: Boolean(data?.stripe_connect_details_submitted),
    chargesEnabled: Boolean(data?.stripe_connect_charges_enabled),
    payoutsEnabled: Boolean(data?.stripe_connect_payouts_enabled),
  };
}

export type PayoutEligibility = {
  canReceive: boolean;
  reasons: string[];
  availableCents: number;
  minimumPayoutCents: number;
  stripeConfigured: boolean;
  connectAccountId: string | null;
};

/**
 * Server-side payout eligibility check. Does not send money.
 */
export async function canCreatorReceivePayout(): Promise<PayoutEligibility> {
  const [summary, connect, minimumPayoutCents] = await Promise.all([
    getCreatorEarningsSummary(),
    getCreatorConnectSnapshot(),
    Promise.resolve(getMinimumPayoutCents()),
  ]);

  const reasons: string[] = [];
  const stripeConfigured = isStripeConfigured();

  if (!stripeConfigured) {
    reasons.push("Stripe is not configured for this environment.");
  }
  if (!connect.accountId) {
    reasons.push("No Stripe Connect account is linked yet.");
  } else if (!connect.payoutsEnabled) {
    reasons.push("Stripe Connect payouts are not enabled on the linked account.");
  }
  if (summary.availableCents <= 0) {
    reasons.push("No available earnings to pay out.");
  } else if (summary.availableCents < minimumPayoutCents) {
    reasons.push(
      `Available balance is below the configured minimum payout threshold.`,
    );
  }

  return {
    canReceive: reasons.length === 0,
    reasons,
    availableCents: summary.availableCents,
    minimumPayoutCents,
    stripeConfigured,
    connectAccountId: connect.accountId,
  };
}
