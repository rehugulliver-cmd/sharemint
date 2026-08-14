"use client";

import type { RefObject } from "react";
import { Button } from "./Button";

type ConfirmDialogProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  pending?: boolean;
  destructive?: boolean;
  /** Server Action to run when the confirm button is submitted. */
  formAction: (formData: FormData) => void;
  hiddenFields?: Record<string, string>;
  error?: string | null;
};

/**
 * Accessible confirmation modal built on the native `<dialog>` element, which
 * gives us a focus trap, Escape-to-close, and a backdrop for free. The
 * confirm button submits a real Server Action form; the caller owns the
 * `dialogRef` so it can open the dialog with `showModal()` from a plain
 * "Publish"/"Archive" trigger button elsewhere in the tree.
 */
export function ConfirmDialog({
  dialogRef,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  pending = false,
  destructive = false,
  formAction,
  hiddenFields,
  error,
}: ConfirmDialogProps) {
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-dialog-title"
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-0 shadow-2xl ring-1 ring-slate-200 backdrop:bg-slate-900/50 dark:bg-slate-900 dark:ring-slate-700"
      onClose={(event) => event.stopPropagation()}
    >
      <div className="p-6">
        <h2
          id="confirm-dialog-title"
          className="text-lg font-semibold text-slate-900 dark:text-white"
        >
          {title}
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{description}</p>

        {error && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={pending}
            onClick={() => dialogRef.current?.close()}
          >
            {cancelLabel}
          </Button>
          <form action={formAction}>
            {Object.entries(hiddenFields ?? {}).map(([name, value]) => (
              <input key={name} type="hidden" name={name} value={value} />
            ))}
            <Button
              type="submit"
              variant={destructive ? "danger" : "primary"}
              size="sm"
              disabled={pending}
            >
              {pending ? "Working..." : confirmLabel}
            </Button>
          </form>
        </div>
      </div>
    </dialog>
  );
}
