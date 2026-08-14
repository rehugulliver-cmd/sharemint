import { Check, X } from "lucide-react";
import { getPublishReadiness } from "@/lib/guides/validation";
import type { Guide } from "@/lib/guides/types";
import { cn } from "@/lib/utils";

type PublishReadinessProps = {
  guide: Guide;
  creatorActive: boolean;
  creatorNotSuspended: boolean;
  className?: string;
};

/**
 * Completeness checklist mirrored by server-side `publishGuide()` /
 * `getPublishReadiness`. UI readiness is not the security boundary.
 */
export function PublishReadiness({
  guide,
  creatorActive,
  creatorNotSuspended,
  className,
}: PublishReadinessProps) {
  const guideItems = getPublishReadiness(guide);
  const infoKeys = new Set(["title", "description", "category", "price", "currency"]);
  const fileKeys = new Set(["pdf", "thumbnail"]);

  const infoItems = guideItems.filter((item) => infoKeys.has(item.key));
  const fileItems = guideItems.filter((item) => fileKeys.has(item.key));
  const accountItems = [
    { key: "creator-active", label: "Creator account active", met: creatorActive },
    {
      key: "creator-not-suspended",
      label: "Creator not suspended",
      met: creatorNotSuspended,
    },
  ];

  const isReady =
    guideItems.every((item) => item.met) &&
    accountItems.every((item) => item.met);

  return (
    <div className={className}>
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
        Publish readiness
      </h3>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        All items must be complete before you can publish.
      </p>

      <Section title="Guide information" items={infoItems} />
      <Section title="Files" items={fileItems} />
      <Section title="Account" items={accountItems} />

      {!isReady && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 ring-1 ring-amber-200/60 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-900">
          Publish Guide stays unavailable until every item is complete.
        </p>
      )}
      {isReady && guide.status === "draft" && (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900">
          Ready to publish. Confirm with Publish Guide when you want it visible in
          the marketplace.
        </p>
      )}
      {guide.status === "published" && (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900">
          Published — Visible in marketplace.
        </p>
      )}
    </div>
  );
}

function Section({
  title,
  items,
}: {
  title: string;
  items: { key: string; label: string; met: boolean }[];
}) {
  return (
    <div className="mt-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {title}
      </p>
      <ul className="mt-2 space-y-2">
        {items.map((item) => (
          <li key={item.key} className="flex items-center gap-2 text-sm">
            <span
              className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                item.met
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                  : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500",
              )}
              aria-hidden="true"
            >
              {item.met ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
            </span>
            <span
              className={cn(
                item.met
                  ? "text-slate-700 dark:text-slate-300"
                  : "text-slate-500 dark:text-slate-400",
              )}
            >
              {item.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
