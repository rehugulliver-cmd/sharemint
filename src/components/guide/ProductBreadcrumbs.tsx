import Link from "next/link";
import { ChevronRight } from "lucide-react";

type ProductBreadcrumbsProps = {
  title: string;
  category: string;
};

export function ProductBreadcrumbs({ title, category }: ProductBreadcrumbsProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-6 text-sm text-slate-500 sm:mb-8"
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link
            href="/"
            className="transition-colors hover:text-brand-600"
          >
            Home
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="h-4 w-4 text-slate-300" />
        </li>
        <li>
          <Link
            href="/browse"
            className="transition-colors hover:text-brand-600"
          >
            Browse
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="h-4 w-4 text-slate-300" />
        </li>
        <li>
          <Link
            href={`/browse?category=${encodeURIComponent(category)}`}
            className="transition-colors hover:text-brand-600"
          >
            {category}
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="h-4 w-4 text-slate-300" />
        </li>
        <li>
          <span className="font-medium text-slate-900 line-clamp-1">
            {title}
          </span>
        </li>
      </ol>
    </nav>
  );
}
