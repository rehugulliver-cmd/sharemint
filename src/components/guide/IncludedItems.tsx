import { Check } from "lucide-react";

type IncludedItemsProps = {
  items: string[];
};

export function IncludedItems({ items }: IncludedItemsProps) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 sm:p-8">
      <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
        What&apos;s Included
      </h2>
      <ul className="mt-6 space-y-3">
        {items.map((item) => (
          <li
            key={item}
            className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-100"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            </span>
            <span className="text-sm font-medium text-slate-800 sm:text-base">
              {item}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
