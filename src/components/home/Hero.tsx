import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/80 via-white to-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl" />
        <div className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-1.5 text-sm font-medium text-brand-700">
            <Sparkles className="h-4 w-4" />
            ShareMint — the premium digital guide marketplace
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl sm:leading-tight">
            Turn Knowledge{" "}
            <span className="bg-gradient-to-r from-brand-600 to-brand-700 bg-clip-text text-transparent">
              Into Income
            </span>
          </h1>

          <p className="mt-6 text-lg leading-relaxed text-slate-600 sm:text-xl">
            Buy, sell and promote premium digital guides.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button href="/browse" size="lg">
              Browse Guides
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button href="/signup" variant="secondary" size="lg">
              Become a Creator
            </Button>
          </div>

          <div className="mt-16 grid grid-cols-3 gap-8 border-t border-slate-200/80 pt-10">
            {[
              { value: "10K+", label: "Guides sold" },
              { value: "2.5K", label: "Active creators" },
              { value: "98%", label: "Satisfaction rate" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-bold text-slate-900 sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
