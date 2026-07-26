import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && <p className="sm-text-eyebrow mb-3">{eyebrow}</p>}
      <h2 className="sm-heading-section">{title}</h2>
      {description && (
        <p className="sm-text-body mt-4 text-lg">{description}</p>
      )}
    </div>
  );
}
