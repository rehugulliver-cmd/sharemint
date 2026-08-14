"use client";

import { useActionState, useEffect, useState } from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { REPORT_REASONS } from "@/lib/admin/constants";
import {
  reportGuideAction,
  type ReportGuideState,
} from "@/app/guides/[slug]/reportActions";

const initial: ReportGuideState = { error: null };

type ReportGuideButtonProps = {
  guideId: string;
};

export function ReportGuideButton({ guideId }: ReportGuideButtonProps) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(reportGuideAction, initial);

  useEffect(() => {
    if (state.success) {
      setOpen(false);
    }
  }, [state.success]);

  return (
    <div className="mt-4">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline"
        >
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          Report this guide
        </button>
      ) : (
        <form action={action} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <input type="hidden" name="guideId" value={guideId} />
          <p className="text-sm font-medium text-slate-900">Report this guide</p>
          <label className="block text-sm text-slate-600">
            Reason
            <select
              name="reason"
              required
              className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
              defaultValue=""
            >
              <option value="" disabled>
                Select a reason
              </option>
              {REPORT_REASONS.map((reason) => (
                <option key={reason.value} value={reason.value}>
                  {reason.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-slate-600">
            Details (optional)
            <textarea
              name="description"
              rows={3}
              maxLength={2000}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              placeholder="Helpful context for moderators"
            />
          </label>
          {state.error ? (
            <p className="text-sm text-red-600" role="alert">
              {state.error}
            </p>
          ) : null}
          {state.success ? (
            <p className="text-sm text-emerald-700">Report submitted. Thank you.</p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "Submitting…" : "Submit report"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
