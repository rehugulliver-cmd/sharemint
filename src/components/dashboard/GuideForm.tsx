"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AuthField, AuthSelect, AuthTextArea } from "@/components/auth/AuthField";
import { Button } from "@/components/ui/Button";
import { ALL_CATEGORIES } from "@/types/browse";
import { SUPPORTED_CURRENCIES } from "@/lib/guides/types";
import type { Guide } from "@/lib/guides/types";
import {
  updateGuideAction,
  type GuideActionState,
} from "@/app/dashboard/creator/guides/[id]/actions";

const initialState: GuideActionState = { error: null };

const categoryOptions = ALL_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

const currencyOptions = SUPPORTED_CURRENCIES.map((currency) => ({
  value: currency.value,
  label: currency.label,
}));

type GuideFormProps = {
  guide: Guide;
};

export function GuideForm({ guide }: GuideFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateGuideAction,
    initialState,
  );

  const [dirty, setDirty] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const isFirstState = useRef(true);
  const fieldErrors = state.fieldErrors ?? {};

  // Warn on real browser navigation (reload/close tab) if there are unsaved
  // edits. In-app client-side navigation via Next `Link` doesn't fire
  // `beforeunload`, so this deliberately keeps to the one warning mechanism
  // the App Router can reliably support without a fragile global router hook.
  useEffect(() => {
    if (!dirty) return;
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  // `state` is a new object reference every time the action actually runs
  // (but the very same `initialState` reference on first render), so this
  // reliably distinguishes "just submitted" from "never submitted yet".
  useEffect(() => {
    if (isFirstState.current) {
      isFirstState.current = false;
      return;
    }
    if (state.error) {
      setDirty(true);
      return;
    }
    setDirty(false);
    setJustSaved(true);
    const timeout = setTimeout(() => setJustSaved(false), 3000);
    return () => clearTimeout(timeout);
  }, [state]);

  return (
    <form
      action={formAction}
      onChange={() => setDirty(true)}
      className="space-y-6 rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800 sm:p-8"
    >
      <input type="hidden" name="guideId" value={guide.id} />

      <div className="grid gap-5 sm:grid-cols-2">
        <AuthField
          label="Guide Title"
          name="title"
          defaultValue={guide.title}
          placeholder="Enter guide title"
          error={fieldErrors.title}
          required
          disabled={isPending}
        />
        <AuthSelect
          label="Category"
          name="category"
          options={categoryOptions}
          defaultValue={guide.category ?? ""}
          error={fieldErrors.category}
          required
          disabled={isPending}
        />
      </div>

      <AuthField
        label="Short Description"
        name="shortDescription"
        defaultValue={guide.short_description ?? ""}
        placeholder="Brief summary shown on guide cards"
        error={fieldErrors.shortDescription}
        disabled={isPending}
      />

      <AuthTextArea
        label="Full Description"
        name="description"
        defaultValue={guide.description ?? ""}
        placeholder="Detailed description of your guide"
        error={fieldErrors.description}
        disabled={isPending}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <AuthField
          label="Price"
          name="price"
          type="number"
          min="0"
          step="0.01"
          defaultValue={guide.price ?? ""}
          placeholder="49.00"
          error={fieldErrors.price}
          disabled={isPending}
        />
        <AuthSelect
          label="Currency"
          name="currency"
          options={currencyOptions}
          defaultValue={guide.currency}
          error={fieldErrors.currency}
          disabled={isPending}
        />
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Changing the title does not change this guide&apos;s URL slug, so
        existing links stay stable.
      </p>

      {state.error && (
        <p role="alert" className="text-sm text-rose-600">
          {state.error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
        <span role="status" aria-live="polite" className="text-sm text-slate-500 dark:text-slate-400">
          {justSaved && "Saved."}
          {!justSaved && dirty && "Unsaved changes"}
        </span>
      </div>
    </form>
  );
}
