"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import {
  toggleSavedGuideAction,
  type AccountActionState,
} from "@/app/dashboard/settings/actions";
import { loginHref } from "@/lib/routes";
import { cn } from "@/lib/utils";

const initialState: AccountActionState = { error: null };

type SaveGuideButtonProps = {
  guideId: string;
  guidePath: string;
  initiallySaved: boolean;
  isAuthenticated: boolean;
  variant?: "icon" | "button";
  className?: string;
};

export function SaveGuideButton({
  guideId,
  guidePath,
  initiallySaved,
  isAuthenticated,
  variant = "button",
  className,
}: SaveGuideButtonProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    toggleSavedGuideAction,
    initialState,
  );

  const saved = state.success
    ? state.success.toLowerCase().includes("removed")
      ? false
      : true
    : initiallySaved;

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [state.success, router]);

  if (!isAuthenticated) {
    if (variant === "icon") {
      return (
        <a
          href={loginHref(guidePath)}
          aria-label="Sign in to save this guide"
          className={cn(
            "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:text-rose-500",
            className,
          )}
        >
          <Heart className="h-4 w-4" />
        </a>
      );
    }

    return (
      <a
        href={loginHref(guidePath)}
        className={cn(
          "inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
          className,
        )}
      >
        <Heart className="h-4 w-4" aria-hidden="true" />
        Sign in to save
      </a>
    );
  }

  return (
    <form action={formAction} className={cn(variant === "icon" && "absolute right-3 top-3", className)}>
      <input type="hidden" name="guideId" value={guideId} />
      <input type="hidden" name="intent" value={saved ? "remove" : "save"} />
      <button
        type="submit"
        disabled={pending}
        aria-pressed={saved}
        aria-label={saved ? "Remove from saved guides" : "Save guide"}
        className={cn(
          variant === "icon"
            ? "flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:text-rose-500 disabled:opacity-60"
            : "inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-60",
        )}
      >
        <Heart
          className={cn("h-4 w-4 transition-colors", saved && "fill-rose-500 text-rose-500")}
          aria-hidden="true"
        />
        {variant === "button" && (pending ? "Saving..." : saved ? "Saved" : "Save Guide")}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {state.success ?? state.error ?? ""}
      </span>
      {state.error && variant === "button" && (
        <p className="mt-2 text-center text-xs text-rose-600" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
