"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { AuthField, AuthSelect } from "@/components/auth/AuthField";
import { Button } from "@/components/ui/Button";
import { activateCreator, type ActivateCreatorState } from "@/app/dashboard/creator/onboarding/actions";
import { DASHBOARD_PATH } from "@/lib/routes";

const countries = [
  { value: "", label: "Select your country" },
  { value: "NZ", label: "New Zealand" },
  { value: "AU", label: "Australia" },
  { value: "US", label: "United States" },
  { value: "GB", label: "United Kingdom" },
  { value: "CA", label: "Canada" },
  { value: "OTHER", label: "Other" },
];

const initialState: ActivateCreatorState = { error: null };

export function CreatorOnboardingForm() {
  const [state, formAction, isPending] = useActionState(
    activateCreator,
    initialState,
  );

  return (
    <div>
      <Link
        href={DASHBOARD_PATH}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-brand-600 dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-600 to-teal-500 p-8 text-white shadow-lg shadow-brand-600/20">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Become a Creator</h1>
            <p className="mt-1 max-w-md text-sm text-brand-50/90">
              Tell us a little about yourself to start selling guides on
              ShareMint.
            </p>
          </div>
        </div>
      </div>

      <form
        action={formAction}
        className="space-y-5 rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800 sm:p-8"
      >
        <AuthField
          label="Display Name"
          name="displayName"
          placeholder="How buyers will see you"
          required
          disabled={isPending}
        />

        <AuthField
          label="Business Name (optional)"
          name="businessName"
          placeholder="Your business or brand name"
          disabled={isPending}
        />

        <AuthSelect
          label="Country"
          name="country"
          options={countries}
          defaultValue=""
          required
          disabled={isPending}
        />

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="acceptTerms"
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            disabled={isPending}
          />
          <span className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            I accept the Creator Terms of Service and understand
            ShareMint&apos;s commission structure.
          </span>
        </label>

        {state.error && <p className="text-sm text-rose-600">{state.error}</p>}

        <Button type="submit" size="lg" className="w-full" disabled={isPending}>
          {isPending ? "Activating..." : "Become a Creator"}
        </Button>
      </form>
    </div>
  );
}
