import { browseGuides } from "@/data/browseGuides";
import { GuideCard } from "@/components/browse/GuideCard";

type RelatedGuidesProps = {
  guideIds: string[];
};

export function RelatedGuides({ guideIds }: RelatedGuidesProps) {
  const guides = guideIds
    .map((id) => browseGuides.find((g) => g.id === id))
    .filter((g): g is NonNullable<typeof g> => g !== undefined);

  if (guides.length === 0) return null;

  return (
    <section className="mt-16 border-t border-slate-200 pt-16">
      <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
        Related Guides
      </h2>
      <p className="mt-2 text-slate-600">
        Customers who bought this guide also viewed
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {guides.map((guide) => (
          <GuideCard key={guide.id} guide={guide} />
        ))}
      </div>
    </section>
  );
}
