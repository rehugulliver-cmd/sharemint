import { Hero } from "@/components/home/Hero";
import { FeaturedGuides } from "@/components/home/FeaturedGuides";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Benefits } from "@/components/home/Benefits";
import { PricingCta } from "@/components/home/PricingCta";

export default function Home() {
  return (
    <main>
      <Hero />
      <FeaturedGuides />
      <HowItWorks />
      <Benefits />
      <PricingCta />
    </main>
  );
}
