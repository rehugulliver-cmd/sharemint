import { cn } from "@/lib/utils";
import {
  productSectionClassName,
  productSectionTitleClassName,
} from "./sectionStyles";

type ProductSectionProps = {
  id?: string;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
};

export function ProductSection({
  id,
  title,
  description,
  children,
  className,
}: ProductSectionProps) {
  return (
    <section id={id} className={cn(productSectionClassName, className)}>
      {title && (
        <div>
          <h2 className={productSectionTitleClassName}>{title}</h2>
          {description && (
            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              {description}
            </p>
          )}
        </div>
      )}
      <div className={title ? "mt-6" : undefined}>{children}</div>
    </section>
  );
}
