import React from "react";
import { AuthField, AuthSelect } from "@/components/auth/AuthField";
import { PRODUCT_CATEGORIES, FIELD_LIMITS } from "@/lib/creator/constants";
import type { ValidationErrors } from "@/lib/creator/validation";
import type { ProductDraft } from "@/types/product";
import { FormTextArea, TagsInput } from "../FormFields";

type InfoStepProps = {
  data: ProductDraft;
  errors: ValidationErrors;
  onChange: (patch: Partial<ProductDraft>) => void;
};

export function InfoStep({ data, errors, onChange }: InfoStepProps) {
  function updateOutcome(index: number, value: string) {
    const outcomes = [...(data.learningOutcomes ?? [""])];
    outcomes[index] = value;
    onChange({ learningOutcomes: outcomes });
  }

  function addOutcome() {
    const outcomes = [...(data.learningOutcomes ?? []), ""];
    if (outcomes.length <= FIELD_LIMITS.maxOutcomes) {
      onChange({ learningOutcomes: outcomes });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Product Information</h2>
        <p className="mt-1 text-sm text-slate-500">
          Tell customers what your digital product offers.
        </p>
      </div>

      <AuthField
        label="Product Title"
        name="title"
        value={data.title ?? ""}
        onChange={(e) => onChange({ title: e.target.value })}
        placeholder="e.g. The Complete AI Business Toolkit"
        maxLength={FIELD_LIMITS.title}
        error={errors.title}
        required
      />

      <AuthSelect
        label="Category"
        name="category"
        options={[...PRODUCT_CATEGORIES]}
        value={data.category ?? "business"}
        onChange={(e) => onChange({ category: e.target.value })}
      />
      {errors.category && (
        <p className="-mt-4 text-xs text-danger">{errors.category}</p>
      )}

      <AuthField
        label="Short Description"
        name="shortDescription"
        value={data.shortDescription ?? ""}
        onChange={(e) => onChange({ shortDescription: e.target.value })}
        placeholder="Brief summary for marketplace listings"
        maxLength={FIELD_LIMITS.shortDescription}
        error={errors.shortDescription}
        required
      />

      <FormTextArea
        label="Full Description"
        name="fullDescription"
        value={data.fullDescription ?? ""}
        onChange={(e) => onChange({ fullDescription: e.target.value })}
        placeholder="Detailed description of your product"
        maxLength={FIELD_LIMITS.fullDescription}
        error={errors.fullDescription}
        hint={`${(data.fullDescription ?? "").length}/${FIELD_LIMITS.fullDescription} characters`}
        required
      />

      <TagsInput
        label="Tags"
        value={data.tags ?? []}
        onChange={(tags) => onChange({ tags })}
        maxTags={FIELD_LIMITS.maxTags}
      />

      <AuthField
        label="Target Audience"
        name="targetAudience"
        value={data.targetAudience ?? ""}
        onChange={(e) => onChange({ targetAudience: e.target.value })}
        placeholder="Who is this product for?"
        maxLength={FIELD_LIMITS.targetAudience}
        error={errors.targetAudience}
        required
      />

      <div>
        <label className="sm-label">Learning Outcomes / Benefits</label>
        <div className="space-y-2">
          {(data.learningOutcomes ?? [""]).map((outcome, index) => (
            <input
              key={index}
              value={outcome}
              onChange={(e) => updateOutcome(index, e.target.value)}
              placeholder={`Outcome ${index + 1}`}
              maxLength={FIELD_LIMITS.outcome}
              className="sm-input"
            />
          ))}
        </div>
        {(data.learningOutcomes ?? []).length < FIELD_LIMITS.maxOutcomes && (
          <button
            type="button"
            onClick={addOutcome}
            className="mt-2 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            + Add another outcome
          </button>
        )}
        {errors.learningOutcomes && (
          <p className="mt-1.5 text-xs text-danger">{errors.learningOutcomes}</p>
        )}
      </div>
    </div>
  );
}
