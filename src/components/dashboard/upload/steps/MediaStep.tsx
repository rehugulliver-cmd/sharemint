"use client";

import { useRef, useState } from "react";
import { ImageIcon, FileText, Upload, X } from "lucide-react";
import { FILE_LIMITS } from "@/lib/creator/constants";
import {
  fileToDataUrl,
  formatFileSize,
  validateCoverFile,
  validateDigitalFile,
  type ValidationErrors,
} from "@/lib/creator/validation";
import type { ProductDraft } from "@/types/product";
import { cn } from "@/lib/utils";

type MediaStepProps = {
  data: ProductDraft;
  errors: ValidationErrors;
  onChange: (patch: Partial<ProductDraft>) => void;
};

export function MediaStep({ data, errors, onChange }: MediaStepProps) {
  const coverRef = useRef<HTMLInputElement>(null);
  const pdfRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleCover(file: File | null) {
    if (!file) return;
    const err = validateCoverFile(file);
    if (err) {
      setUploadError(err);
      return;
    }
    setIsUploading(true);
    setUploadError(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      onChange({ coverImageDataUrl: dataUrl, coverImageName: file.name });
    } catch {
      setUploadError("Failed to upload cover image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handlePdf(file: File | null) {
    if (!file) return;
    const err = validateDigitalFile(file);
    if (err) {
      setUploadError(err);
      return;
    }
    setIsUploading(true);
    setUploadError(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      onChange({
        digitalFileDataUrl: dataUrl,
        digitalFileName: file.name,
        digitalFileSize: file.size,
      });
    } catch {
      setUploadError("Failed to upload PDF. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Product Media</h2>
        <p className="mt-1 text-sm text-slate-500">
          Upload a cover image and your digital product file.
        </p>
      </div>

      {uploadError && (
        <p className="rounded-xl bg-danger-light px-4 py-3 text-sm text-danger ring-1 ring-red-100">
          {uploadError}
        </p>
      )}

      {isUploading && (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
          Uploading…
        </p>
      )}

      {/* Cover image */}
      <div>
        <label className="sm-label">Cover Image</label>
        {data.coverImageDataUrl ? (
          <div className="relative overflow-hidden rounded-xl border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.coverImageDataUrl}
              alt="Cover preview"
              className="aspect-video w-full object-cover"
            />
            <div className="flex items-center justify-between border-t border-border bg-background-secondary px-4 py-3">
              <span className="truncate text-sm text-slate-600">
                {data.coverImageName}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => coverRef.current?.click()}
                  className="text-sm font-medium text-brand-600 hover:text-brand-700"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({ coverImageDataUrl: null, coverImageName: null })
                  }
                  className="text-slate-400 hover:text-danger"
                  aria-label="Remove cover"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => coverRef.current?.click()}
            className={cn(
              "flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background-secondary px-6 py-10 transition-colors hover:border-brand-400 hover:bg-brand-50/50",
              errors.coverImage && "border-red-300",
            )}
          >
            <ImageIcon className="h-10 w-10 text-slate-400" />
            <span className="mt-2 text-sm font-medium text-slate-700">
              Click to upload cover image
            </span>
            <span className="mt-1 text-xs text-slate-500">
              {FILE_LIMITS.cover.label} · max 5MB
            </span>
          </button>
        )}
        <input
          ref={coverRef}
          type="file"
          accept={FILE_LIMITS.cover.accept}
          className="hidden"
          onChange={(e) => handleCover(e.target.files?.[0] ?? null)}
        />
        {errors.coverImage && (
          <p className="mt-1.5 text-xs text-danger">{errors.coverImage}</p>
        )}
      </div>

      {/* Digital file */}
      <div>
        <label className="sm-label">Digital File (PDF)</label>
        {data.digitalFileName ? (
          <div className="flex items-center justify-between rounded-xl border border-border bg-white px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {data.digitalFileName}
                </p>
                {data.digitalFileSize != null && (
                  <p className="text-xs text-slate-500">
                    {formatFileSize(data.digitalFileSize)}
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => pdfRef.current?.click()}
                className="text-sm font-medium text-brand-600 hover:text-brand-700"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    digitalFileDataUrl: null,
                    digitalFileName: null,
                    digitalFileSize: null,
                  })
                }
                className="text-slate-400 hover:text-danger"
                aria-label="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => pdfRef.current?.click()}
            className={cn(
              "flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background-secondary px-6 py-10 transition-colors hover:border-brand-400 hover:bg-brand-50/50",
              errors.digitalFile && "border-red-300",
            )}
          >
            <Upload className="h-10 w-10 text-slate-400" />
            <span className="mt-2 text-sm font-medium text-slate-700">
              Click to upload PDF
            </span>
            <span className="mt-1 text-xs text-slate-500">Max 50MB</span>
          </button>
        )}
        <input
          ref={pdfRef}
          type="file"
          accept={FILE_LIMITS.digital.accept}
          className="hidden"
          onChange={(e) => handlePdf(e.target.files?.[0] ?? null)}
        />
        {errors.digitalFile && (
          <p className="mt-1.5 text-xs text-danger">{errors.digitalFile}</p>
        )}
      </div>
    </div>
  );
}
