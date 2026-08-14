"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { isValidInternalRoute } from "@/lib/routes";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  comingSoon?: boolean;
};

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "sm-btn-primary text-white hover:text-white active:scale-[0.98]",
  secondary:
    "bg-white text-brand-700 ring-1 ring-brand-200 shadow-sm hover:bg-brand-50 hover:ring-brand-300 active:scale-[0.98]",
  outline:
    "bg-transparent text-foreground ring-1 ring-border hover:bg-background-secondary",
  ghost:
    "bg-transparent text-slate-600 hover:bg-background-secondary hover:text-foreground",
  danger:
    "bg-danger text-white shadow-sm hover:bg-danger-hover",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  href,
  comingSoon = false,
  children,
  onClick,
  type = "button",
  disabled,
  ...props
}: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
    variantStyles[variant],
    sizeStyles[size],
    comingSoon && "cursor-not-allowed opacity-75",
    className,
  );

  function handleComingSoon(
    event: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>,
  ) {
    event.preventDefault();
    window.alert("Coming soon — this feature is under development.");
  }

  if (href && !comingSoon) {
    const isExternal = href.startsWith("http");
    const isHashOnly = href.startsWith("#");
    const routeIsValid = isExternal || isHashOnly || isValidInternalRoute(href);

    if (!routeIsValid) {
      return (
        <button
          type="button"
          className={classes}
          onClick={handleComingSoon}
          disabled={disabled}
          {...props}
        >
          {children}
        </button>
      );
    }

    if (isExternal) {
      return (
        <a
          href={href}
          className={classes}
          target="_blank"
          rel="noopener noreferrer"
        >
          {children}
        </a>
      );
    }

    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      onClick={comingSoon ? handleComingSoon : onClick}
      aria-disabled={comingSoon || disabled}
      disabled={comingSoon ? false : disabled}
      {...props}
    >
      {children}
    </button>
  );
}
