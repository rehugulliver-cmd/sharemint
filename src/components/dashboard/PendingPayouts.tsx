import { Button } from "@/components/ui/Button";
import { DashboardCard } from "./DashboardCard";
import type { PayoutInfo } from "./types";

type PendingPayoutsProps = {
  payout: PayoutInfo;
};

export function PendingPayouts({ payout }: PendingPayoutsProps) {
  return (
    <DashboardCard title="Pending Payouts" className="mt-8">
      <div className="grid gap-6 sm:grid-cols-3">
        <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100 dark:bg-slate-800/50 dark:ring-slate-700">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Available Balance
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            ${payout.availableBalance.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100 dark:bg-slate-800/50 dark:ring-slate-700">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Pending Balance
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            ${payout.pendingBalance.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100 dark:bg-slate-800/50 dark:ring-slate-700">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Next Payout Date
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            {payout.nextPayoutDate}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Stripe Connect will handle payouts.
        </p>
        <Button comingSoon>Withdraw</Button>
      </div>
    </DashboardCard>
  );
}
