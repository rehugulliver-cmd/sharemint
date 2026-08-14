import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type FeatureCtaCardProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel: string;
  /** Real destination for the action button. Omit to fall back to a "coming soon" placeholder. */
  actionHref?: string;
  className?: string;
};

/**
 * Attractive call-to-action shown in place of a locked dashboard section
 * (e.g. creator or affiliate features that haven't been activated yet).
 */
export function FeatureCtaCard({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  className,
}: FeatureCtaCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-600 to-teal-500 p-8 text-white shadow-lg shadow-brand-600/20",
        className,
      )}
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
      <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold">{title}</h3>
            <p className="mt-1 max-w-md text-sm text-brand-50/90">
              {description}
            </p>
          </div>
        </div>
        <Button
          variant="secondary"
          href={actionHref}
          comingSoon={!actionHref}
          className="shrink-0"
        >
          {actionLabel}
        </Button>
      </div>
    </div>
  );
}
