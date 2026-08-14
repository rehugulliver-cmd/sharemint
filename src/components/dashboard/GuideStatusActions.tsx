"use client";

import { useActionState, useRef } from "react";
import { Archive, Rocket, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  archiveGuideAction,
  publishGuideAction,
  restoreGuideAction,
  type GuideActionState,
} from "@/app/dashboard/creator/guides/[id]/actions";
import type { GuideStatus } from "@/lib/guides/types";

const initialState: GuideActionState = { error: null };

type GuideStatusActionsProps = {
  guideId: string;
  status: GuideStatus;
  /** Server-computed readiness — UI gate only; server re-validates on publish. */
  canPublish?: boolean;
  /** "full" is used on the guide edit page. "compact" is used in the My
   * Guides table row — same actions, smaller buttons, no wrapping errors. */
  variant?: "full" | "compact";
};

/**
 * Lifecycle controls for guide management.
 * Publish requires an explicit confirmation and remains disabled until the
 * server-side readiness checklist is complete.
 */
export function GuideStatusActions({
  guideId,
  status,
  canPublish = false,
  variant = "full",
}: GuideStatusActionsProps) {
  const publishDialogRef = useRef<HTMLDialogElement>(null);
  const archiveDialogRef = useRef<HTMLDialogElement>(null);

  const [publishState, publishAction, isPublishing] = useActionState(
    publishGuideAction,
    initialState,
  );
  const [archiveState, archiveAction, isArchiving] = useActionState(
    archiveGuideAction,
    initialState,
  );
  const [restoreState, restoreAction, isRestoring] = useActionState(
    restoreGuideAction,
    initialState,
  );

  const restoreError = restoreState.error;
  const size = variant === "compact" ? "sm" : "md";

  return (
    <div className={variant === "compact" ? "inline-flex flex-col gap-1" : "flex flex-col gap-3"}>
      <div className="flex flex-wrap items-center gap-2">
        {status === "draft" && variant === "full" && (
          <>
            <Button
              type="button"
              size={size}
              disabled={!canPublish || isPublishing}
              onClick={() => publishDialogRef.current?.showModal()}
            >
              <Rocket className="h-4 w-4" />
              Publish Guide
            </Button>
            <ConfirmDialog
              dialogRef={publishDialogRef}
              title="Publish Guide"
              description="Once published, this guide will become visible in the ShareMint marketplace. Buyers will be able to discover it from Browse and the public guide page. The PDF stays private until a purchase is completed."
              confirmLabel="Publish Guide"
              pending={isPublishing}
              formAction={publishAction}
              hiddenFields={{ guideId }}
              error={publishState.error}
            />
          </>
        )}

        {(status === "draft" || status === "published") && (
          <>
            <Button
              type="button"
              variant="secondary"
              size={size}
              onClick={() => archiveDialogRef.current?.showModal()}
            >
              <Archive className="h-4 w-4" />
              {status === "draft" ? "Cancel draft" : "Archive"}
            </Button>
            <ConfirmDialog
              dialogRef={archiveDialogRef}
              title={status === "draft" ? "Cancel this draft?" : "Archive this guide?"}
              description={
                status === "published"
                  ? "Archiving removes this guide from the marketplace immediately. Customers who already own it keep their access. You can restore it to draft at any time."
                  : "This draft will be archived and hidden from active workflows. You can restore it to draft at any time. Guides cannot be permanently deleted."
              }
              confirmLabel={status === "draft" ? "Cancel draft" : "Archive"}
              destructive
              pending={isArchiving}
              formAction={archiveAction}
              hiddenFields={{ guideId }}
              error={archiveState.error}
            />
          </>
        )}

        {status === "archived" && (
          <form action={restoreAction}>
            <input type="hidden" name="guideId" value={guideId} />
            <Button
              type="submit"
              variant="secondary"
              size={size}
              disabled={isRestoring}
            >
              <RotateCcw className="h-4 w-4" />
              {isRestoring ? "Restoring..." : "Restore to Draft"}
            </Button>
          </form>
        )}
      </div>

      {status === "draft" && !canPublish && variant === "full" && (
        <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Complete the checklist before publishing.
        </p>
      )}

      {restoreError && <p className="max-w-sm text-sm text-rose-600">{restoreError}</p>}
    </div>
  );
}
