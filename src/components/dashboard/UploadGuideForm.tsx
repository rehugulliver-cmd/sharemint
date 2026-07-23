"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Upload } from "lucide-react";
import { AuthField, AuthSelect } from "@/components/auth/AuthField";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const categories = [
  { value: "business", label: "Business" },
  { value: "ai", label: "AI" },
  { value: "marketing", label: "Marketing" },
  { value: "finance", label: "Finance" },
  { value: "productivity", label: "Productivity" },
  { value: "technology", label: "Technology" },
];

const difficulties = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

const languages = [
  { value: "english", label: "English" },
  { value: "maori", label: "Māori" },
  { value: "spanish", label: "Spanish" },
  { value: "french", label: "French" },
];

function TextAreaField({
  label,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const fieldId = props.id ?? props.name;

  return (
    <div>
      <label
        htmlFor={fieldId}
        className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
      >
        {label}
      </label>
      <textarea
        id={fieldId}
        className="min-h-[120px] w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition-all placeholder:text-slate-400 focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        {...props}
      />
    </div>
  );
}

function FileField({
  label,
  accept,
  fileName,
  onFileChange,
}: {
  label: string;
  accept: string;
  fileName: string | null;
  onFileChange: (file: File | null) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-6 py-8 transition-all hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-600">
        <Upload className="h-8 w-8 text-slate-400" />
        <span className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
          Click to upload
        </span>
        <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {accept.replace(/\./g, "").toUpperCase()} files only
        </span>
        <input
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
        />
      </label>
      {fileName && (
        <p className="mt-2 text-sm text-indigo-600 dark:text-indigo-400">
          Selected: {fileName}
        </p>
      )}
    </div>
  );
}

function ToggleField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 rounded-full transition-colors",
          checked ? "bg-indigo-600" : "bg-slate-200 dark:bg-slate-700",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
            checked && "translate-x-5",
          )}
        />
      </button>
    </label>
  );
}

export function UploadGuideForm() {
  const [coverFile, setCoverFile] = useState<string | null>(null);
  const [pdfFile, setPdfFile] = useState<string | null>(null);
  const [tags, setTags] = useState("");
  const [learningOutcomes, setLearningOutcomes] = useState(["", ""]);
  const [includedItems, setIncludedItems] = useState(["", ""]);
  const [allowAffiliates, setAllowAffiliates] = useState(true);
  const [lifetimeUpdates, setLifetimeUpdates] = useState(true);
  const [moneyBackGuarantee, setMoneyBackGuarantee] = useState(true);
  const [message, setMessage] = useState("");

  function handleListChange(
    index: number,
    value: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>,
  ) {
    setter((prev) => prev.map((item, i) => (i === index ? value : item)));
  }

  function handleMockSubmit(action: "publish" | "draft") {
    setMessage(
      `Mock ${action === "publish" ? "published" : "draft saved"} successfully. No backend connected.`,
    );
  }

  return (
    <div>
      <Link
        href="/dashboard/creator"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          Upload New Guide
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Add a new digital guide to your store. Mock upload only.
        </p>
      </div>

      <form
        className="space-y-8 rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800 sm:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          handleMockSubmit("publish");
        }}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <AuthField label="Guide Title" name="title" placeholder="Enter guide title" required />
          <AuthSelect label="Category" name="category" options={categories} defaultValue="business" />
        </div>

        <AuthField
          label="Short Description"
          name="shortDescription"
          placeholder="Brief summary for listings"
          required
        />

        <TextAreaField
          label="Full Description"
          name="fullDescription"
          placeholder="Detailed description of your guide"
          required
        />

        <div className="grid gap-5 sm:grid-cols-3">
          <AuthField
            label="Price ($)"
            name="price"
            type="number"
            min="0"
            step="0.01"
            placeholder="49.00"
            required
          />
          <AuthSelect label="Difficulty" name="difficulty" options={difficulties} defaultValue="beginner" />
          <AuthSelect label="Language" name="language" options={languages} defaultValue="english" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FileField
            label="Cover Image Upload"
            accept="image/*"
            fileName={coverFile}
            onFileChange={(file) => setCoverFile(file?.name ?? null)}
          />
          <FileField
            label="PDF Upload"
            accept=".pdf"
            fileName={pdfFile}
            onFileChange={(file) => setPdfFile(file?.name ?? null)}
          />
        </div>

        <AuthField
          label="Tags"
          name="tags"
          placeholder="ai, business, marketing (comma separated)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />

        <AuthField
          label="Affiliate Commission %"
          name="commission"
          type="number"
          min="0"
          max="100"
          placeholder="30"
          defaultValue="30"
        />

        <div className="space-y-3">
          <ToggleField label="Allow Affiliates" checked={allowAffiliates} onChange={setAllowAffiliates} />
          <ToggleField label="Lifetime Updates" checked={lifetimeUpdates} onChange={setLifetimeUpdates} />
          <ToggleField
            label="Money Back Guarantee"
            checked={moneyBackGuarantee}
            onChange={setMoneyBackGuarantee}
          />
        </div>

        <div>
          <label className="mb-3 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Learning Outcomes
          </label>
          <div className="space-y-2">
            {learningOutcomes.map((outcome, index) => (
              <input
                key={index}
                value={outcome}
                onChange={(e) =>
                  handleListChange(index, e.target.value, setLearningOutcomes)
                }
                placeholder={`Outcome ${index + 1}`}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm shadow-sm focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            ))}
          </div>
        </div>

        <div>
          <label className="mb-3 block text-sm font-medium text-slate-700 dark:text-slate-300">
            What&apos;s Included
          </label>
          <div className="space-y-2">
            {includedItems.map((item, index) => (
              <input
                key={index}
                value={item}
                onChange={(e) =>
                  handleListChange(index, e.target.value, setIncludedItems)
                }
                placeholder={`Included item ${index + 1}`}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm shadow-sm focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            ))}
          </div>
        </div>

        {message && (
          <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 ring-1 ring-emerald-100 dark:bg-emerald-950 dark:text-emerald-400">
            {message}
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="submit" size="lg" className="flex-1">
            Publish
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="flex-1"
            onClick={() => handleMockSubmit("draft")}
          >
            Save Draft
          </Button>
        </div>
      </form>
    </div>
  );
}
