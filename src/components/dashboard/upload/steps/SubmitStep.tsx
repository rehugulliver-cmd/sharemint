import { CheckCircle, Clock, FileCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";

type SubmitStepProps = {
  isSubmitting: boolean;
  onSaveDraft: () => void;
  onSubmitForReview: () => void;
  successMessage: string | null;
};

export function SubmitStep({
  isSubmitting,
  onSaveDraft,
  onSubmitForReview,
  successMessage,
}: SubmitStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Ready to Submit</h2>
        <p className="mt-1 text-sm text-slate-500">
          Save as a draft to continue later, or submit for review to publish on
          ShareMint.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-white p-5">
          <Clock className="h-8 w-8 text-amber-500" />
          <h3 className="mt-3 font-semibold text-foreground">Save Draft</h3>
          <p className="mt-1 text-sm text-slate-500">
            Keep working on your product. Only you can see drafts.
          </p>
          <Button
            type="button"
            variant="secondary"
            className="mt-4 w-full"
            disabled={isSubmitting}
            onClick={onSaveDraft}
          >
            Save Draft
          </Button>
        </div>

        <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-5">
          <FileCheck className="h-8 w-8 text-brand-600" />
          <h3 className="mt-3 font-semibold text-foreground">Submit for Review</h3>
          <p className="mt-1 text-sm text-slate-500">
            Our team reviews listings for quality before they go live.
          </p>
          <Button
            type="button"
            className="mt-4 w-full"
            disabled={isSubmitting}
            onClick={onSubmitForReview}
          >
            {isSubmitting ? "Submitting…" : "Submit for Review"}
          </Button>
        </div>
      </div>

      <div className="rounded-xl bg-background-secondary p-4 text-sm text-slate-600">
        <p className="font-medium text-foreground">What happens next?</p>
        <ul className="mt-2 space-y-1">
          <li>• Draft — editable anytime from your dashboard</li>
          <li>• Pending Review — typically reviewed within 2–3 business days</li>
          <li>• Approved → Published — visible in the marketplace</li>
        </ul>
      </div>

      {successMessage && (
        <p
          className="flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800 ring-1 ring-brand-100"
          role="status"
        >
          <CheckCircle className="h-4 w-4 shrink-0" />
          {successMessage}
        </p>
      )}
    </div>
  );
}
