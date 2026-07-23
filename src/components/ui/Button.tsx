"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { isValidInternalRoute } from "@/lib/routes";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  comingSoon?: boolean;
};

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-indigo-600 text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-600/30",
  secondary:
    "bg-white text-slate-900 ring-1 ring-slate-200 shadow-sm hover:bg-slate-50 hover:ring-slate-300",
  outline:
    "bg-transparent text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50 hover:ring-slate-400",
  ghost: "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900",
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
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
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
