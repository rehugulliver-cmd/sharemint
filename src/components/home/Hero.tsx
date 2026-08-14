import {
  ArrowRight,
  BookOpen,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const previewGuides = [
  {
    title: "AI Business Toolkit",
    author: "Sarah T.",
    price: "$59",
    gradient: "from-brand-600 via-emerald-500 to-teal-500",
    offset: "translate-y-0",
  },
  {
    title: "Creator Launch Playbook",
    author: "Mia R.",
    price: "$39",
    gradient: "from-teal-600 via-brand-500 to-brand-400",
    offset: "translate-y-8 lg:translate-y-12",
  },
  {
    title: "Growth Marketing Guide",
    author: "Alex K.",
    price: "$34",
    gradient: "from-emerald-600 via-brand-600 to-brand-700",
    offset: "translate-y-4 lg:translate-y-6",
  },
];

export function Hero() {
  return (
    <section className="sm-hero-mesh relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgb(5 150 105 / 0.12) 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />
      <div className="pointer-events-none absolute -right-32 top-1/4 h-96 w-96 rounded-full bg-brand-300/20 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-teal-200/30 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-16">
          <div className="mx-auto max-w-xl text-center lg:mx-0 lg:text-left">
            <div className="sm-badge mx-auto lg:mx-0">
              <Sparkles className="h-3.5 w-3.5" />
              Premium digital guide marketplace
            </div>

            <h1 className="sm-heading-display mt-6">
              Turn Knowledge{" "}
              <span className="sm-gradient-text">Into Income</span>
            </h1>

            <p className="sm-text-body mt-6 text-lg sm:text-xl">
              ShareMint connects creators, affiliates, and learners through
              premium digital guides — built for trust, growth, and community.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
              <Button href="/browse" size="lg">
                Browse Guides
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button href="/signup" variant="secondary" size="lg">
                Become a Creator
              </Button>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-6 border-t border-brand-200/60 pt-8">
              {[
                { value: "10K+", label: "Guides sold", icon: BookOpen },
                { value: "2.5K", label: "Creators", icon: Users },
                { value: "98%", label: "Satisfaction", icon: TrendingUp },
              ].map(({ value, label, icon: Icon }) => (
                <div key={label}>
                  <p className="flex items-center justify-center gap-1 text-2xl font-bold text-slate-900 lg:justify-start sm:text-3xl">
                    {value}
                  </p>
                  <p className="mt-1 flex items-center justify-center gap-1 text-xs text-slate-500 lg:justify-start sm:text-sm">
                    <Icon className="hidden h-3.5 w-3.5 text-brand-500 sm:inline" />
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto hidden w-full max-w-md lg:block lg:max-w-none">
            <div className="relative mx-auto h-[420px] w-full max-w-lg">
              {previewGuides.map((guide, index) => (
                <article
                  key={guide.title}
                  className={`absolute w-[72%] overflow-hidden rounded-2xl bg-white shadow-[var(--shadow-elevated)] ring-1 ring-brand-100/80 transition-transform duration-500 hover:scale-[1.02] ${guide.offset}`}
                  style={{
                    left: `${index * 14}%`,
                    zIndex: previewGuides.length - index,
                  }}
                >
                  <div
                    className={`aspect-[16/10] bg-gradient-to-br ${guide.gradient}`}
                  />
                  <div className="p-4">
                    <p className="text-sm font-semibold text-slate-900">
                      {guide.title}
                    </p>
                    <div className="mt-1 flex items-center justify-between">
                      <p className="text-xs text-slate-500">by {guide.author}</p>
                      <p className="text-sm font-bold text-brand-700">
                        {guide.price}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
