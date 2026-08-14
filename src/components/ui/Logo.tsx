import Link from "next/link";
import { Share2 } from "lucide-react";
import { SITE_NAME } from "@/lib/branding";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  variant?: "default" | "light" | "footer";
  showLink?: boolean;
};

export function Logo({
  className,
  variant = "default",
  showLink = true,
}: LogoProps) {
  const iconClass =
    variant === "light"
      ? "bg-white/20 backdrop-blur-sm shadow-none"
      : variant === "footer"
        ? "bg-brand-500 shadow-none"
        : "bg-gradient-to-br from-brand-500 to-brand-700 shadow-md shadow-brand-600/25";

  const textClass =
    variant === "light" || variant === "footer"
      ? "text-white"
      : "text-slate-900";

  const content = (
    <>
      <div
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-xl",
          iconClass,
          variant === "light" && "h-10 w-10",
        )}
      >
        <Share2 className="h-5 w-5 text-white" />
      </div>
      <span className={cn("text-xl font-bold tracking-tight", textClass)}>
        {SITE_NAME}
      </span>
    </>
  );

  if (!showLink) {
    return (
      <div className={cn("flex items-center gap-2.5", className)}>{content}</div>
    );
  }

  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-2.5 transition-opacity hover:opacity-80",
        className,
      )}
    >
      {content}
    </Link>
  );
}
