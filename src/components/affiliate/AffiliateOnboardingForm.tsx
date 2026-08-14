"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import {
  activateAffiliate,
  type ActivateAffiliateState,
} from "@/app/dashboard/affiliate/actions";

const initialState: ActivateAffiliateState = { error: null };

export function AffiliateOnboardingForm() {
  const [state, formAction, isPending] = useActionState(
    activateAffiliate,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="space-y-5 rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 sm:p-8"
    >
      <label className="flex items-start gap-3 text-sm text-slate-700">
        <input
          type="checkbox"
          name="acceptTerms"
          className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          required
        />
        <span>
          I agree to the Affiliate Terms and understand commissions are only
          earned on valid attributed purchases.
        </span>
      </label>

      {state.error ? (
        <p className="text-sm text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Activating…" : "Activate Affiliate Tools"}
      </Button>
    </form>
  );
}
