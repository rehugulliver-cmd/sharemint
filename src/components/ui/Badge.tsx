import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "draft"
  | "pending"
  | "published"
  | "rejected"
  | "approved"
  | "archived"
  | "sales"
  | "earnings"
  | "completed"
  | "refunded"
  | "default";

type BadgeProps = {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
};

const variantStyles: Record<BadgeVariant, string> = {
  draft: "bg-amber-50 text-amber-800 ring-amber-200/60",
  pending: "bg-sky-50 text-sky-800 ring-sky-200/60",
  approved: "bg-teal-50 text-teal-800 ring-teal-200/60",
  published: "bg-brand-50 text-brand-800 ring-brand-200/60",
  rejected: "bg-danger-light text-danger ring-red-200/60",
  archived: "bg-slate-100 text-slate-600 ring-slate-200/60",
  sales: "bg-brand-50 text-brand-700 ring-brand-200/60",
  earnings: "bg-teal-50 text-teal-800 ring-teal-200/60",
  completed: "bg-brand-50 text-brand-800 ring-brand-200/60",
  refunded: "bg-slate-100 text-slate-600 ring-slate-200/60",
  default: "bg-background-secondary text-foreground ring-slate-200/80",
};

export function Badge({
  variant = "default",
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Map creator product statuses to badge variants */
export function productStatusBadgeVariant(
  status: import("@/types/product").ProductStatus,
): BadgeVariant {
  switch (status) {
    case "Draft":
      return "draft";
    case "Pending Review":
      return "pending";
    case "Approved":
      return "approved";
    case "Rejected":
      return "rejected";
    case "Published":
      return "published";
  }
}

/** Map dashboard guide statuses to badge variants */
export function guideStatusBadgeVariant(
  status: "Published" | "Draft" | "Archived",
): BadgeVariant {
  switch (status) {
    case "Published":
      return "published";
    case "Draft":
      return "draft";
    case "Archived":
      return "archived";
  }
}

/** Map sale statuses to badge variants */
export function saleStatusBadgeVariant(
  status: "Completed" | "Pending" | "Refunded",
): BadgeVariant {
  switch (status) {
    case "Completed":
      return "completed";
    case "Pending":
      return "pending";
    case "Refunded":
      return "refunded";
  }
}
