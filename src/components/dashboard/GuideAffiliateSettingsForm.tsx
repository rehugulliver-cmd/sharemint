"use client";

import { useActionState } from "react";
import { AuthField } from "@/components/auth/AuthField";
import { Button } from "@/components/ui/Button";
import {
  updateGuideAffiliateSettingsAction,
  type GuideAffiliateSettingsState,
} from "@/app/dashboard/creator/guides/[id]/affiliateActions";

type GuideAffiliateSettingsFormProps = {
  guideId: string;
  affiliateEnabled: boolean;
  affiliateCommissionBps: number | null;
  defaultCommissionBps: number;
};

const initialState: GuideAffiliateSettingsState = { error: null };

export function GuideAffiliateSettingsForm({
  guideId,
  affiliateEnabled,
  affiliateCommissionBps,
  defaultCommissionBps,
}: GuideAffiliateSettingsFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateGuideAffiliateSettingsAction,
    initialState,
  );
  const displayPercent =
    affiliateCommissionBps !== null
      ? (affiliateCommissionBps / 100).toString()
      : defaultCommissionBps > 0
        ? (defaultCommissionBps / 100).toString()
        : "";

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="guideId" value={guideId} />
      <label className="flex items-start gap-3 text-sm text-slate-700">
        <input
          type="checkbox"
          name="affiliateEnabled"
          defaultChecked={affiliateEnabled}
          className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
        />
        <span>
          Allow affiliates to promote this guide
          <span className="mt-1 block text-xs text-slate-500">
            Affiliates never receive access to your private PDF.
          </span>
        </span>
      </label>

      <div>
        <AuthField
          label="Affiliate commission (%)"
          name="affiliateCommissionPercent"
          type="number"
          min={0}
          max={100}
          step="0.01"
          defaultValue={displayPercent}
        />
        <p className="mt-1.5 text-xs text-slate-500">
          {defaultCommissionBps === 0 && affiliateCommissionBps === null
            ? "Leave blank to use the platform default (currently 0% until configured)."
            : "If someone promotes this guide and generates a sale, they receive this commission from the sale price."}
        </p>
      </div>

      {state.error ? (
        <p className="text-sm text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="text-sm text-brand-700">Affiliate settings saved.</p>
      ) : null}

      <Button type="submit" disabled={isPending} size="sm">
        {isPending ? "Saving…" : "Save affiliate settings"}
      </Button>
    </form>
  );
}
