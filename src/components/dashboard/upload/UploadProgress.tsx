import { cn } from "@/lib/utils";
import { UPLOAD_STEPS, type UploadStepId } from "@/types/product";
import { Check } from "lucide-react";

type UploadProgressProps = {
  currentStep: UploadStepId;
};

export function UploadProgress({ currentStep }: UploadProgressProps) {
  return (
    <nav aria-label="Upload progress" className="mb-8">
      <ol className="flex items-center justify-between gap-1 sm:gap-2">
        {UPLOAD_STEPS.map((step, index) => {
          const isComplete = step.id < currentStep;
          const isCurrent = step.id === currentStep;

          return (
            <li key={step.id} className="flex flex-1 items-center">
              <div className="flex w-full flex-col items-center gap-2">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors sm:h-9 sm:w-9 sm:text-sm",
                    isComplete && "bg-brand-600 text-white",
                    isCurrent && "bg-brand-600 text-white ring-4 ring-brand-100",
                    !isComplete && !isCurrent && "bg-slate-100 text-slate-400",
                  )}
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {isComplete ? <Check className="h-4 w-4" /> : step.id}
                </div>
                <span
                  className={cn(
                    "hidden text-center text-xs font-medium sm:block",
                    isCurrent ? "text-brand-700" : "text-slate-500",
                  )}
                >
                  {step.label}
                </span>
                <span
                  className={cn(
                    "text-center text-[10px] font-medium sm:hidden",
                    isCurrent ? "text-brand-700" : "text-slate-500",
                  )}
                >
                  {step.shortLabel}
                </span>
              </div>
              {index < UPLOAD_STEPS.length - 1 && (
                <div
                  className={cn(
                    "mx-1 hidden h-0.5 flex-1 sm:block",
                    step.id < currentStep ? "bg-brand-600" : "bg-slate-200",
                  )}
                  aria-hidden
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
