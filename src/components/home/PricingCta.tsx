import { Button } from "@/components/ui/Button";

export function PricingCta() {
  return (
    <section id="pricing" className="bg-gradient-to-br from-indigo-600 to-purple-700 py-24">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Ready to turn your knowledge into income?
        </h2>
        <p className="mt-4 text-lg text-indigo-100">
          Join thousands of creators and affiliates already earning on
          GuideMarket. Start for free — no credit card required.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button
            size="lg"
            href="/signup"
            className="bg-white text-indigo-600 shadow-lg hover:bg-indigo-50 hover:shadow-xl"
          >
            Get Started Free
          </Button>
          <Button
            variant="outline"
            size="lg"
            comingSoon
            className="border-white/30 text-white ring-white/30 hover:bg-white/10 hover:ring-white/50"
          >
            View Pricing
          </Button>
        </div>
      </div>
    </section>
  );
}
