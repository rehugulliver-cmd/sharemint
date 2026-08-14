"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

type CopyLinkButtonProps = {
  url: string;
};

export function CopyLinkButton({ url }: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button size="sm" variant="secondary" onClick={handleCopy}>
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}
