"use client";

import { useEffect, useRef } from "react";
import { isValidAffiliateCodeFormat } from "@/lib/affiliate/codes";

type AffiliateReferralCaptureProps = {
  code: string | null;
};

/**
 * Notifies the track endpoint once when a valid ?ref= is present.
 * Cookies are set httpOnly by the server response.
 */
export function AffiliateReferralCapture({ code }: AffiliateReferralCaptureProps) {
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    if (!code || !isValidAffiliateCodeFormat(code)) return;
    ran.current = true;

    void fetch("/api/affiliate/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
      keepalive: true,
      credentials: "same-origin",
    }).catch(() => {
      // Attribution must never break browsing.
    });
  }, [code]);

  return null;
}
