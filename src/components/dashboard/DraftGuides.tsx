import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { DashboardCard } from "./DashboardCard";
import type { DraftGuide } from "./types";

type DraftGuidesProps = {
  drafts: DraftGuide[];
};

export function DraftGuides({ drafts }: DraftGuidesProps) {
  return (
    <DashboardCard
      title="Draft Guides"
      description="Pick up where you left off."
      className="mt-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {drafts.map((draft) => (
          <div
            key={draft.id}
            className="flex gap-4 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100 transition-all hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-800/50 dark:ring-slate-700"
          >
            <div
              className={cn(
                "h-20 w-16 shrink-0 rounded-lg bg-gradient-to-br",
                draft.coverGradient,
              )}
            />
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold text-slate-900 dark:text-white">
                {draft.title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {draft.category} · Edited {draft.lastEdited}
              </p>
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Progress</span>
                  <span>{draft.progress}%</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${draft.progress}%` }}
                  />
                </div>
              </div>
              <Button
                size="sm"
                comingSoon
                className="mt-3"
              >
                Continue Editing
              </Button>
            </div>
          </div>
        ))}
      </div>
    </DashboardCard>
  );
}
