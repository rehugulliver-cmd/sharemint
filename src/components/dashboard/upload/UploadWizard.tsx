"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { productsApi } from "@/lib/api/products";
import {
  validateInfoStep,
  validateMediaStep,
  validatePricingStep,
  type ValidationErrors,
} from "@/lib/creator/validation";
import type { ProductDraft, UploadStepId } from "@/types/product";
import { UploadProgress } from "./UploadProgress";
import { InfoStep } from "./steps/InfoStep";
import { MediaStep } from "./steps/MediaStep";
import { PricingStep } from "./steps/PricingStep";
import { PreviewStep } from "./steps/PreviewStep";
import { SubmitStep } from "./steps/SubmitStep";

export function UploadWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productId = searchParams.get("productId");
  const initialStep = parseInt(searchParams.get("step") ?? "1", 10) as UploadStepId;

  const [step, setStep] = useState<UploadStepId>(
    initialStep >= 1 && initialStep <= 5 ? initialStep : 1,
  );
  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadDraft = useCallback(async () => {
    setIsLoading(true);
    try {
      if (productId) {
        const existing = await productsApi.loadDraft(productId);
        setDraft(existing ?? (await productsApi.createDraft()));
      } else {
        setDraft(await productsApi.createDraft());
      }
    } finally {
      setIsLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    loadDraft();
  }, [loadDraft]);

  function updateDraft(patch: Partial<ProductDraft>) {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
    setErrors({});
  }

  function goNext() {
    if (!draft) return;
    if (step === 1) {
      const stepErrors = validateInfoStep(draft);
      setErrors(stepErrors);
      if (Object.keys(stepErrors).length > 0) return;
    }
    if (step === 2) {
      const stepErrors = validateMediaStep(draft);
      setErrors(stepErrors);
      if (Object.keys(stepErrors).length > 0) return;
    }
    if (step === 3) {
      const stepErrors = validatePricingStep(draft);
      setErrors(stepErrors);
      if (Object.keys(stepErrors).length > 0) return;
    }
    setStep((s) => Math.min(5, s + 1) as UploadStepId);
    setSuccessMessage(null);
  }

  function goBack() {
    setStep((s) => Math.max(1, s - 1) as UploadStepId);
    setErrors({});
  }

  async function handleSaveDraft() {
    if (!draft) return;
    setIsSubmitting(true);
    setSuccessMessage(null);
    try {
      const saved = await productsApi.saveDraft(draft);
      setDraft((prev) => (prev ? { ...prev, id: saved.id } : prev));
      setSuccessMessage("Draft saved successfully.");
      setTimeout(() => router.push("/dashboard/creator"), 1200);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSubmitForReview() {
    if (!draft) return;
    const allErrors = {
      ...validateInfoStep(draft),
      ...validateMediaStep(draft),
      ...validatePricingStep(draft),
    };
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      setStep(1);
      return;
    }
    setIsSubmitting(true);
    setSuccessMessage(null);
    try {
      await productsApi.submitForReview(draft);
      setSuccessMessage("Submitted for review! We'll notify you when it's approved.");
      setTimeout(() => router.push("/dashboard/creator"), 1800);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading || !draft) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-slate-500">Loading…</p>
      </div>
    );
  }

  return (
    <div>
      <Link
        href="/dashboard/creator"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-brand-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
          {productId ? "Edit Product" : "Create New Product"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload and manage your digital product on ShareMint.
        </p>
      </div>

      <UploadProgress currentStep={step} />

      <div className="sm-card mb-6 p-6 sm:p-8">
        {step === 1 && (
          <InfoStep data={draft} errors={errors} onChange={updateDraft} />
        )}
        {step === 2 && (
          <MediaStep data={draft} errors={errors} onChange={updateDraft} />
        )}
        {step === 3 && (
          <PricingStep data={draft} errors={errors} onChange={updateDraft} />
        )}
        {step === 4 && <PreviewStep data={draft} />}
        {step === 5 && (
          <SubmitStep
            isSubmitting={isSubmitting}
            onSaveDraft={handleSaveDraft}
            onSubmitForReview={handleSubmitForReview}
            successMessage={successMessage}
          />
        )}
      </div>

      {step < 5 && (
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            onClick={goBack}
            disabled={step === 1}
          >
            Back
          </Button>
          <Button type="button" onClick={goNext}>
            Continue
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {step === 5 && (
        <div className="flex justify-start">
          <Button type="button" variant="ghost" onClick={goBack}>
            Back to Preview
          </Button>
        </div>
      )}
    </div>
  );
}
