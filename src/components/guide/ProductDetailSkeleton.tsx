import { cn } from "@/lib/utils";
import { productSectionClassName } from "./sectionStyles";

function Block({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-slate-200/80",
        className,
      )}
      aria-hidden="true"
    />
  );
}

export function ProductDetailSkeleton() {
  return (
    <main className="min-h-screen bg-slate-50/50" aria-busy="true" aria-label="Loading product">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <Block className="mb-8 h-4 w-64" />

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Block className="aspect-[4/3] w-full rounded-2xl sm:aspect-[16/10] lg:aspect-[4/3]" />
            <div className="mt-4 flex gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Block key={i} className="h-16 w-16 rounded-xl sm:h-20 sm:w-20" />
              ))}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <Block className="h-6 w-24 rounded-full" />
            <Block className="h-10 w-full" />
            <Block className="h-10 w-3/4" />
            <Block className="h-20 w-full" />
            <Block className="h-6 w-48" />
          </div>

          <div className={cn(productSectionClassName, "hidden lg:col-span-3 lg:block lg:sticky lg:top-24 lg:self-start")}>
            <Block className="h-10 w-24" />
            <Block className="mt-4 h-12 w-32" />
            <Block className="mt-6 h-12 w-full rounded-xl" />
            <Block className="mt-3 h-10 w-full rounded-xl" />
          </div>
        </div>

        <Block className="mt-8 h-10 w-full rounded-xl lg:hidden" />

        <div className="mt-12 space-y-8 lg:mt-16">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className={productSectionClassName}>
              <Block className="h-8 w-48" />
              <Block className="mt-6 h-24 w-full" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
