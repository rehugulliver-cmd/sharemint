import { Check } from "lucide-react";

type LearningOutcomesProps = {
  outcomes: string[];
};

export function LearningOutcomes({ outcomes }: LearningOutcomesProps) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 sm:p-8">
      <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
        What You&apos;ll Learn
      </h2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {outcomes.map((outcome) => (
          <li key={outcome} className="flex items-start gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
            <span className="text-sm leading-relaxed text-slate-700 sm:text-base">
              {outcome}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
