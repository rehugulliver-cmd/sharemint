"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { getOrCreateAffiliateLinkAction } from "@/app/dashboard/affiliate/actions";

type GetAffiliateLinkButtonProps = {
  guideId: string;
};

export function GetAffiliateLinkButton({ guideId }: GetAffiliateLinkButtonProps) {
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    setError(null);
    setCopied(false);
    startTransition(async () => {
      const result = await getOrCreateAffiliateLinkAction(guideId);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setUrl(result.url);
      try {
        await navigator.clipboard.writeText(result.url);
        setCopied(true);
      } catch {
        setCopied(false);
      }
    });
  }

  return (
    <div className="space-y-2">
      <Button size="sm" onClick={handleClick} disabled={isPending}>
        {isPending ? "Creating…" : copied ? "Copied" : url ? "Copy Link" : "Get Link"}
      </Button>
      {url ? (
        <p className="break-all text-xs text-slate-500">{url}</p>
      ) : null}
      {error ? (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
