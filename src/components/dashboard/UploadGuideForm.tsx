"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AuthField, AuthSelect, AuthTextArea } from "@/components/auth/AuthField";
import { FileField } from "@/components/dashboard/FileField";
import { Button } from "@/components/ui/Button";
import { ALL_CATEGORIES } from "@/types/browse";
import { SUPPORTED_CURRENCIES, type CreateGuideInput, type GuideFieldErrors } from "@/lib/guides/types";
import { createClient as createBrowserClient } from "@/lib/supabase/client";
import { validatePdfFile, validateThumbnailFile } from "@/lib/storage/validation";
import {
  deleteGuideFile,
  deleteGuideThumbnail,
  uploadGuidePdf,
  uploadGuideThumbnail,
} from "@/lib/storage/service";
import { attachGuideFilesAction } from "@/lib/guides/fileActions";
import { createDraftGuideForUploadAction } from "@/app/dashboard/creator/upload/actions";

type Stage = "idle" | "preparing" | "uploading-pdf" | "uploading-thumbnail" | "saving" | "done";

const STAGE_LABELS: Record<Stage, string> = {
  idle: "Create Draft",
  preparing: "Preparing upload...",
  "uploading-pdf": "Uploading PDF...",
  "uploading-thumbnail": "Uploading thumbnail...",
  saving: "Saving guide...",
  done: "Upload complete.",
};

const categoryOptions = ALL_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

const currencyOptions = SUPPORTED_CURRENCIES.map((currency) => ({
  value: currency.value,
  label: currency.label,
}));

type FormFields = {
  title: string;
  shortDescription: string;
  description: string;
  category: string;
  price: string;
  currency: string;
};

const initialFields: FormFields = {
  title: "",
  shortDescription: "",
  description: "",
  category: categoryOptions[0]?.value ?? "",
  price: "",
  currency: "USD",
};

export function UploadGuideForm() {
  const router = useRouter();
  const [fields, setFields] = useState<FormFields>(initialFields);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<GuideFieldErrors>({});
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [thumbnailError, setThumbnailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const isSubmitting = stage !== "idle" && stage !== "done";

  // The draft guide is created once and reused across retries so a failed
  // upload step never produces duplicate guide records.
  const draftRef = useRef<{ guideId: string; creatorId: string } | null>(null);

  useEffect(() => {
    if (!thumbnailFile) {
      setThumbnailPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(thumbnailFile);
    setThumbnailPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [thumbnailFile]);

  function updateField<K extends keyof FormFields>(key: K, value: FormFields[K]) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setFormError(null);
    setFieldErrors({});

    const pdfCheck = validatePdfFile(pdfFile);
    setPdfError(pdfCheck.valid ? null : pdfCheck.error);

    const thumbnailCheck = validateThumbnailFile(thumbnailFile);
    setThumbnailError(thumbnailCheck.valid ? null : thumbnailCheck.error);

    if (!pdfCheck.valid || !thumbnailCheck.valid) return;

    const priceRaw = fields.price.trim();
    const input: CreateGuideInput = {
      title: fields.title,
      shortDescription: fields.shortDescription,
      description: fields.description,
      category: fields.category,
      price: priceRaw === "" ? null : Number(priceRaw),
      currency: fields.currency,
    };

    try {
      let draft = draftRef.current;
      if (!draft) {
        setStage("preparing");
        const draftResult = await createDraftGuideForUploadAction(input);
        if (!draftResult.success) {
          setFormError(draftResult.error);
          setFieldErrors(draftResult.fieldErrors ?? {});
          setStage("idle");
          return;
        }
        draft = { guideId: draftResult.guideId, creatorId: draftResult.creatorId };
        draftRef.current = draft;
      }

      const supabase = createBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // Path ownership must match the live session — never trust a client-supplied creator id.
      if (!user?.id || user.id !== draft.creatorId) {
        setFormError("Your session expired. Please sign in again and retry.");
        setStage("idle");
        return;
      }

      const creatorId = user.id;

      setStage("uploading-pdf");
      const pdfResult = await uploadGuidePdf(supabase, creatorId, draft.guideId, pdfFile!);
      if (!pdfResult.success) {
        setFormError(pdfResult.error);
        setStage("idle");
        return;
      }

      let thumbnailPath: string | undefined;
      if (thumbnailFile) {
        setStage("uploading-thumbnail");
        const thumbnailResult = await uploadGuideThumbnail(
          supabase,
          creatorId,
          draft.guideId,
          thumbnailFile,
        );
        if (!thumbnailResult.success) {
          // The PDF upload from this batch is now orphaned — remove it
          // rather than leaving an unreferenced file behind.
          await deleteGuideFile(supabase, pdfResult.path);
          setFormError(thumbnailResult.error);
          setStage("idle");
          return;
        }
        thumbnailPath = thumbnailResult.path;
      }

      setStage("saving");
      const attachResult = await attachGuideFilesAction(draft.guideId, {
        pdfPath: pdfResult.path,
        ...(thumbnailPath ? { thumbnailPath } : {}),
      });

      if (!attachResult.success) {
        await deleteGuideFile(supabase, pdfResult.path);
        if (thumbnailPath) {
          await deleteGuideThumbnail(supabase, thumbnailPath);
        }
        setFormError(attachResult.error);
        setStage("idle");
        return;
      }

      setStage("done");
      router.push(`/dashboard/creator/guides/${draft.guideId}`);
    } catch {
      setFormError("Something went wrong while uploading. Please try again.");
      setStage("idle");
    }
  }

  return (
    <div>
      <Link
        href="/dashboard/creator"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-brand-600 dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          Create a New Guide
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Your guide is saved as a draft — you can edit, preview, and publish it
          from its management page once your files are uploaded.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800 sm:p-8"
        aria-busy={isSubmitting}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <AuthField
            label="Guide Title"
            name="title"
            placeholder="Enter guide title"
            value={fields.title}
            onChange={(e) => updateField("title", e.target.value)}
            error={fieldErrors.title}
            required
            disabled={isSubmitting}
          />
          <AuthSelect
            label="Category"
            name="category"
            options={categoryOptions}
            value={fields.category}
            onChange={(e) => updateField("category", e.target.value)}
            required
            disabled={isSubmitting}
          />
        </div>

        <AuthField
          label="Short Description"
          name="shortDescription"
          placeholder="Brief summary shown on guide cards"
          value={fields.shortDescription}
          onChange={(e) => updateField("shortDescription", e.target.value)}
          error={fieldErrors.shortDescription}
          disabled={isSubmitting}
        />

        <AuthTextArea
          label="Full Description"
          name="description"
          placeholder="Detailed description of your guide"
          value={fields.description}
          onChange={(e) => updateField("description", e.target.value)}
          error={fieldErrors.description}
          disabled={isSubmitting}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <AuthField
            label="Price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            placeholder="49.00"
            value={fields.price}
            onChange={(e) => updateField("price", e.target.value)}
            error={fieldErrors.price}
            disabled={isSubmitting}
          />
          <AuthSelect
            label="Currency"
            name="currency"
            options={currencyOptions}
            value={fields.currency}
            onChange={(e) => updateField("currency", e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FileField
            label="Guide PDF"
            accept="application/pdf,.pdf"
            file={pdfFile}
            onChange={setPdfFile}
            error={pdfError}
            hint="Required. PDF only, up to 100 MB."
            required
            disabled={isSubmitting}
          />
          <FileField
            label="Thumbnail (optional)"
            accept="image/jpeg,image/png,image/webp"
            file={thumbnailFile}
            onChange={setThumbnailFile}
            error={thumbnailError}
            hint="JPG, PNG, or WEBP, up to 5 MB."
            previewUrl={thumbnailPreviewUrl}
            disabled={isSubmitting}
          />
        </div>

        <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600 ring-1 ring-slate-100 dark:bg-slate-800/50 dark:text-slate-400 dark:ring-slate-800">
          Your guide stays a draft until you publish it from its management
          page, so there&apos;s no rush — you can keep editing everything
          after this step.
        </p>

        {formError && (
          <p role="alert" className="text-sm text-danger">
            {formError}
          </p>
        )}

        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span role="status" aria-live="polite">
            {STAGE_LABELS[stage]}
          </span>
        </Button>
      </form>
    </div>
  );
}
