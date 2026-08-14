"use client";

import { useId, useRef } from "react";
import { Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";

type FileFieldProps = {
  label: string;
  accept: string;
  file: File | null;
  onChange: (file: File | null) => void;
  error?: string | null;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
  previewUrl?: string | null;
};

/** Styled file input used for both the initial guide upload and later
 * PDF/thumbnail replacement — shows the selected filename and lets the
 * creator clear their selection before submitting. */
export function FileField({
  label,
  accept,
  file,
  onChange,
  error,
  hint,
  disabled,
  required,
  previewUrl,
}: FileFieldProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    onChange(event.target.files?.[0] ?? null);
  }

  function handleRemove() {
    onChange(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <div>
      <span className="sm-label" id={`${inputId}-label`}>
        {label}
        {required && <span className="text-danger"> *</span>}
      </span>
      <div className="flex flex-wrap items-center gap-3">
        <label
          htmlFor={inputId}
          aria-disabled={disabled}
          className={cn(
            "inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium ring-1 ring-slate-200 transition-colors hover:bg-slate-50 dark:ring-slate-700 dark:hover:bg-slate-800",
            disabled && "pointer-events-none cursor-not-allowed opacity-60",
          )}
        >
          <Upload className="h-4 w-4" />
          {file ? "Replace file" : "Choose file"}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={handleChange}
          disabled={disabled}
          aria-labelledby={`${inputId}-label`}
          aria-describedby={describedBy}
          aria-invalid={Boolean(error)}
        />
        {file ? (
          <div className="flex min-w-0 items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
            <span className="max-w-[200px] truncate">{file.name}</span>
            <button
              type="button"
              onClick={handleRemove}
              disabled={disabled}
              className="rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-rose-500 disabled:pointer-events-none dark:hover:bg-slate-800"
              aria-label={`Remove selected file for ${label}`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <span className="text-sm text-slate-400">No file chosen</span>
        )}
      </div>

      {previewUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewUrl}
          alt=""
          className="mt-3 h-24 w-40 rounded-lg object-cover ring-1 ring-slate-100 dark:ring-slate-800"
        />
      )}

      {error ? (
        <p id={`${inputId}-error`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
