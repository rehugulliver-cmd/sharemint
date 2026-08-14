"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { FileField } from "./FileField";
import { Button } from "@/components/ui/Button";
import { createClient as createBrowserClient } from "@/lib/supabase/client";
import { validatePdfFile, validateThumbnailFile } from "@/lib/storage/validation";
import {
  deleteGuideFile,
  deleteGuideThumbnail,
  fileNameFromPath,
  getGuideThumbnailPublicUrl,
  uploadGuidePdf,
  uploadGuideThumbnail,
} from "@/lib/storage/service";
import { attachGuideFilesAction, createGuideDownloadUrlAction } from "@/lib/guides/fileActions";

type GuideFileManagerProps = {
  guideId: string;
  creatorId: string;
  pdfPath: string | null;
  thumbnailPath: string | null;
};

type FileStage = "idle" | "uploading" | "saving";

/**
 * Lets a creator replace their guide's PDF and/or thumbnail from the
 * management page. Each file type uploads and saves independently: upload
 * the new file, save its path, then delete the old file only after that
 * succeeds — so a failed replace never loses the previous file.
 */
export function GuideFileManager({
  guideId,
  creatorId,
  pdfPath,
  thumbnailPath,
}: GuideFileManagerProps) {
  const router = useRouter();

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfStage, setPdfStage] = useState<FileStage>("idle");
  const [pdfDownloadLoading, setPdfDownloadLoading] = useState(false);
  const [pdfDownloadError, setPdfDownloadError] = useState<string | null>(null);

  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailError, setThumbnailError] = useState<string | null>(null);
  const [thumbnailStage, setThumbnailStage] = useState<FileStage>("idle");
  const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!thumbnailFile) {
      setThumbnailPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(thumbnailFile);
    setThumbnailPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [thumbnailFile]);

  async function handleReplacePdf() {
    const check = validatePdfFile(pdfFile);
    if (!check.valid) {
      setPdfError(check.error);
      return;
    }
    setPdfError(null);
    setPdfStage("uploading");

    const supabase = createBrowserClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Path ownership must match the live session — never trust props alone.
    if (!user?.id || user.id !== creatorId) {
      setPdfError("Your session expired. Please sign in again and retry.");
      setPdfStage("idle");
      return;
    }

    const uploadResult = await uploadGuidePdf(supabase, user.id, guideId, pdfFile!);
    if (!uploadResult.success) {
      setPdfError(uploadResult.error);
      setPdfStage("idle");
      return;
    }

    setPdfStage("saving");
    const attachResult = await attachGuideFilesAction(guideId, { pdfPath: uploadResult.path });
    if (!attachResult.success) {
      // Keep the existing guide PDF; remove only the orphaned new upload.
      await deleteGuideFile(supabase, uploadResult.path);
      setPdfError(attachResult.error);
      setPdfStage("idle");
      return;
    }

    if (attachResult.previousPdfPath && attachResult.previousPdfPath !== uploadResult.path) {
      await deleteGuideFile(supabase, attachResult.previousPdfPath);
    }

    setPdfFile(null);
    setPdfStage("idle");
    router.refresh();
  }

  async function handleReplaceThumbnail() {
    const check = validateThumbnailFile(thumbnailFile);
    if (!check.valid || !thumbnailFile) {
      setThumbnailError(check.valid ? "Select an image to upload." : check.error);
      return;
    }
    setThumbnailError(null);
    setThumbnailStage("uploading");

    const supabase = createBrowserClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.id || user.id !== creatorId) {
      setThumbnailError("Your session expired. Please sign in again and retry.");
      setThumbnailStage("idle");
      return;
    }

    const uploadResult = await uploadGuideThumbnail(supabase, user.id, guideId, thumbnailFile);
    if (!uploadResult.success) {
      setThumbnailError(uploadResult.error);
      setThumbnailStage("idle");
      return;
    }

    setThumbnailStage("saving");
    const attachResult = await attachGuideFilesAction(guideId, { thumbnailPath: uploadResult.path });
    if (!attachResult.success) {
      await deleteGuideThumbnail(supabase, uploadResult.path);
      setThumbnailError(attachResult.error);
      setThumbnailStage("idle");
      return;
    }

    if (attachResult.previousThumbnailPath && attachResult.previousThumbnailPath !== uploadResult.path) {
      await deleteGuideThumbnail(supabase, attachResult.previousThumbnailPath);
    }

    setThumbnailFile(null);
    setThumbnailStage("idle");
    router.refresh();
  }

  async function handlePreviewPdf() {
    setPdfDownloadError(null);
    setPdfDownloadLoading(true);
    const result = await createGuideDownloadUrlAction(guideId);
    setPdfDownloadLoading(false);

    if (!result.success) {
      setPdfDownloadError(result.error);
      return;
    }
    window.open(result.url, "_blank", "noopener,noreferrer");
  }

  const existingThumbnailUrl = getGuideThumbnailPublicUrl(thumbnailPath);
  const pdfFileName = fileNameFromPath(pdfPath);

  return (
    <div className="space-y-6 text-sm">
      <div>
        <p className="font-medium text-slate-700 dark:text-slate-300">Thumbnail</p>
        {existingThumbnailUrl && !thumbnailPreviewUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={existingThumbnailUrl}
            alt=""
            className="mt-2 h-24 w-40 rounded-lg object-cover ring-1 ring-slate-100 dark:ring-slate-800"
          />
        )}
        {!thumbnailPath && !thumbnailPreviewUrl && (
          <p className="mt-1 text-slate-500 dark:text-slate-400">
            No thumbnail uploaded yet — optional, but recommended for the
            marketplace.
          </p>
        )}
        <div className="mt-2">
          <FileField
            label={thumbnailPath ? "Replace thumbnail" : "Upload thumbnail"}
            accept="image/jpeg,image/png,image/webp"
            file={thumbnailFile}
            onChange={setThumbnailFile}
            error={thumbnailError}
            hint="JPG, PNG, or WEBP, up to 5 MB."
            previewUrl={thumbnailPreviewUrl}
            disabled={thumbnailStage !== "idle"}
          />
        </div>
        {thumbnailFile && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="mt-3"
            onClick={handleReplaceThumbnail}
            disabled={thumbnailStage !== "idle"}
          >
            {thumbnailStage === "uploading" && "Uploading..."}
            {thumbnailStage === "saving" && "Saving..."}
            {thumbnailStage === "idle" && "Save Thumbnail"}
          </Button>
        )}
      </div>

      <div className="border-t border-slate-100 pt-6 dark:border-slate-800">
        <p className="font-medium text-slate-700 dark:text-slate-300">PDF</p>
        {pdfFileName ? (
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="truncate text-slate-500 dark:text-slate-400">{pdfFileName}</span>
            <button
              type="button"
              onClick={handlePreviewPdf}
              disabled={pdfDownloadLoading}
              className="inline-flex shrink-0 items-center gap-1 text-brand-600 hover:underline disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              {pdfDownloadLoading ? "Preparing..." : "Preview"}
            </button>
          </div>
        ) : (
          <p className="mt-1 text-slate-500 dark:text-slate-400">
            Not uploaded yet — a PDF is required before this guide can be
            published.
          </p>
        )}
        {pdfDownloadError && <p className="mt-1 text-xs text-danger">{pdfDownloadError}</p>}

        <div className="mt-3">
          <FileField
            label={pdfPath ? "Replace PDF" : "Upload PDF"}
            accept="application/pdf,.pdf"
            file={pdfFile}
            onChange={setPdfFile}
            error={pdfError}
            hint="PDF only, up to 100 MB."
            disabled={pdfStage !== "idle"}
          />
        </div>
        {pdfFile && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="mt-3"
            onClick={handleReplacePdf}
            disabled={pdfStage !== "idle"}
          >
            {pdfStage === "uploading" && "Uploading..."}
            {pdfStage === "saving" && "Saving..."}
            {pdfStage === "idle" && "Save PDF"}
          </Button>
        )}
      </div>
    </div>
  );
}
