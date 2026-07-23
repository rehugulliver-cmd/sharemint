"use client";

import { cn } from "@/lib/utils";

type CategoryChipsProps = {
  categories: readonly string[];
  selected: string[];
  onToggle: (category: string) => void;
  className?: string;
};

export function CategoryChips({
  categories,
  selected,
  onToggle,
  className,
}: CategoryChipsProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-2",
        className,
      )}
    >
      {categories.map((category) => {
        const isActive = selected.includes(category);
        return (
          <button
            key={category}
            type="button"
            onClick={() => onToggle(category)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-all duration-200",
              isActive
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-500"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:ring-slate-300",
            )}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
