import type { GuideAudience } from "@/types/guideDetail";

type AudienceSectionProps = {
  audiences: GuideAudience[];
};

export function AudienceSection({ audiences }: AudienceSectionProps) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 sm:p-8">
      <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
        Who This Guide Is For
      </h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {audiences.map((audience) => (
          <div
            key={audience.id}
            className="rounded-xl bg-slate-50 p-5 ring-1 ring-slate-100 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-md hover:shadow-slate-200/50"
          >
            <span className="text-2xl" role="img" aria-hidden="true">
              {audience.icon}
            </span>
            <h3 className="mt-3 font-semibold text-slate-900">
              {audience.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {audience.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
