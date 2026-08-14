import { ProductSection } from "./ProductSection";

type ProductDescriptionProps = {
  description: string;
  requirements: string[];
};

export function ProductDescription({
  description,
  requirements,
}: ProductDescriptionProps) {
  const paragraphs = description.split("\n\n").filter(Boolean);

  return (
    <div className="space-y-8">
      <ProductSection id="overview" title="Overview">
        <div className="space-y-4 text-base leading-relaxed text-slate-600">
          {paragraphs.length > 0 ? (
            paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{paragraph}</p>
            ))
          ) : (
            <p>No description yet.</p>
          )}
        </div>
      </ProductSection>

      {requirements.length > 0 && (
        <ProductSection id="requirements" title="Requirements">
          <ul className="space-y-2">
            {requirements.map((req) => (
              <li
                key={req}
                className="flex items-start gap-3 text-sm text-slate-700 sm:text-base"
              >
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                {req}
              </li>
            ))}
          </ul>
        </ProductSection>
      )}
    </div>
  );
}
