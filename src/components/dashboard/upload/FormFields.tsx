import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { focusRing } from "@/lib/design-tokens";

type FormTextAreaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  hint?: string;
};

export function FormTextArea({
  label,
  error,
  hint,
  className,
  id,
  ...props
}: FormTextAreaProps) {
  const fieldId = id ?? props.name;

  return (
    <div>
      <label htmlFor={fieldId} className="sm-label">
        {label}
      </label>
      <textarea
        id={fieldId}
        className={cn(
          "sm-input min-h-[120px] py-3",
          focusRing,
          error && "border-red-300 focus:border-red-400 focus:ring-red-400/20",
          className,
        )}
        {...props}
      />
      {hint && !error && (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  );
}

type TagsInputProps = {
  label: string;
  value: string[];
  onChange: (tags: string[]) => void;
  error?: string;
  maxTags?: number;
};

export function TagsInput({
  label,
  value,
  onChange,
  error,
  maxTags = 10,
}: TagsInputProps) {
  const [input, setInput] = useState("");

  function addTag(raw: string) {
    const tag = raw.trim().replace(/,/g, "");
    if (!tag || value.includes(tag) || value.length >= maxTags) return;
    onChange([...value, tag]);
    setInput("");
  }

  return (
    <div>
      <label className="sm-label">{label}</label>
      <div
        className={cn(
          "flex min-h-[44px] flex-wrap gap-2 rounded-xl border border-border bg-white p-2",
          focusRing,
          error && "border-red-300",
        )}
      >
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-800"
          >
            {tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((t) => t !== tag))}
              className="text-brand-600 hover:text-brand-800"
              aria-label={`Remove ${tag}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              addTag(input);
            }
          }}
          onBlur={() => addTag(input)}
          placeholder={value.length >= maxTags ? "" : "Type and press Enter"}
          className="min-w-[120px] flex-1 bg-transparent px-2 py-1 text-sm outline-none"
          disabled={value.length >= maxTags}
        />
      </div>
      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  );
}
