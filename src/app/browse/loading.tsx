function Block({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-200/80 ${className ?? ""}`}
      aria-hidden="true"
    />
  );
}

export default function Loading() {
  return (
    <main
      className="min-h-screen bg-background-secondary"
      aria-busy="true"
      aria-label="Loading marketplace"
    >
      <section className="border-b border-brand-100/60 bg-white/40 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <Block className="mx-auto h-4 w-32" />
          <Block className="mx-auto mt-4 h-10 w-full max-w-xl" />
          <Block className="mx-auto mt-4 h-6 w-full max-w-md" />
          <Block className="mx-auto mt-8 h-14 w-full max-w-2xl rounded-2xl" />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Block key={i} className="h-9 w-24 rounded-full" />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <Block className="h-5 w-32" />
          <Block className="h-10 w-40 rounded-xl" />
        </div>

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="sm-card overflow-hidden p-0">
              <Block className="aspect-[16/10] w-full rounded-none" />
              <div className="space-y-3 p-5">
                <Block className="h-4 w-20 rounded-full" />
                <Block className="h-5 w-3/4" />
                <Block className="h-4 w-full" />
                <Block className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
