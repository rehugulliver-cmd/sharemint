import { AuthField } from "@/components/auth/AuthField";
import {
  calculateEarnings,
  COMMISSION_CONFIG,
} from "@/lib/creator/constants";
import type { ValidationErrors } from "@/lib/creator/validation";
import type { ProductDraft } from "@/types/product";
import { cn } from "@/lib/utils";

type PricingStepProps = {
  data: ProductDraft;
  errors: ValidationErrors;
  onChange: (patch: Partial<ProductDraft>) => void;
};

export function PricingStep({ data, errors, onChange }: PricingStepProps) {
  const price = data.isFree ? 0 : (data.price ?? 0);
  const { creatorEarnings, platformCommission } = calculateEarnings(price);
  const commissionPct = Math.round(COMMISSION_CONFIG.platformRate * 100);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Pricing</h2>
        <p className="mt-1 text-sm text-slate-500">
          Set your price and see estimated earnings.
        </p>
      </div>

      <div className="flex gap-3">
        {(["paid", "free"] as const).map((mode) => {
          const isFree = mode === "free";
          const selected = data.isFree === isFree;
          return (
            <button
              key={mode}
              type="button"
              onClick={() =>
                onChange({ isFree, price: isFree ? 0 : data.price || 29 })
              }
              className={cn(
                "flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors",
                selected
                  ? "border-brand-600 bg-brand-50 text-brand-800"
                  : "border-border bg-white text-slate-600 hover:bg-background-secondary",
              )}
            >
              {isFree ? "Free Product" : "Paid Product"}
            </button>
          );
        })}
      </div>

      {!data.isFree && (
        <div className="grid gap-5 sm:grid-cols-2">
          <AuthField
            label="Price ($)"
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            value={data.price ?? ""}
            onChange={(e) =>
              onChange({ price: parseFloat(e.target.value) || 0 })
            }
            error={errors.price}
            required
          />
          <AuthField
            label="Discount Price ($) — optional"
            name="discountPrice"
            type="number"
            min="0"
            step="0.01"
            value={data.discountPrice ?? ""}
            onChange={(e) => {
              const val = e.target.value;
              onChange({
                discountPrice: val ? parseFloat(val) : null,
              });
            }}
            error={errors.discountPrice}
            placeholder="Leave empty for no discount"
          />
        </div>
      )}

      {!data.isFree && price > 0 && (
        <div className="rounded-xl border border-border bg-background-secondary p-5">
          <p className="text-sm font-semibold text-foreground">
            Earnings estimate
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Based on {commissionPct}% platform commission (configurable for Stripe)
          </p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-white p-4 ring-1 ring-border">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Your earnings
              </dt>
              <dd className="mt-1 text-2xl font-bold text-brand-700">
                ${creatorEarnings.toFixed(2)}
              </dd>
            </div>
            <div className="rounded-lg bg-white p-4 ring-1 ring-border">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Platform commission
              </dt>
              <dd className="mt-1 text-2xl font-bold text-slate-700">
                ${platformCommission.toFixed(2)}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {data.isFree && (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
          Free products are great for lead generation. No commission applies on $0
          sales.
        </p>
      )}
    </div>
  );
}
