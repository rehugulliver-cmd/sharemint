import { howItWorksSteps } from "@/data/howItWorks";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How It Works"
          title="Three simple steps to success"
          description="Whether you're a creator, affiliate, or buyer — GuideMarket makes it effortless."
        />

        <div className="relative mt-16 grid gap-8 md:grid-cols-3">
          <div className="pointer-events-none absolute left-0 right-0 top-24 hidden h-0.5 bg-gradient-to-r from-transparent via-indigo-200 to-transparent md:block" />

          {howItWorksSteps.map((step) => (
            <div
              key={step.id}
              className="group relative flex flex-col items-center rounded-2xl bg-white p-8 text-center shadow-md shadow-slate-200/60 ring-1 ring-slate-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-100/50"
            >
              <div className="absolute -top-4 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white shadow-md shadow-indigo-600/30">
                {step.step}
              </div>

              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-indigo-600/30">
                <step.icon className="h-7 w-7" />
              </div>

              <h3 className="text-xl font-semibold text-slate-900">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
