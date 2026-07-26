import { cn } from "@/lib/utils";
import { cardClasses } from "@/lib/design-tokens";

type CardProps = {
  children: React.ReactNode;
  className?: string;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  as?: "div" | "section" | "article";
};

export function Card({
  children,
  className,
  title,
  description,
  action,
  as: Component = "div",
}: CardProps) {
  return (
    <Component className={cn(cardClasses, className)}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3 sm:mb-6">
          <div>
            {title && (
              <h2 className="text-lg font-semibold text-foreground">{title}</h2>
            )}
            {description && (
              <p className="mt-1 text-sm text-slate-500">{description}</p>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </Component>
  );
}
