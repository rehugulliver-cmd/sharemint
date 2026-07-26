/** ShareMint design system tokens — mirrors CSS variables in globals.css */

export const colors = {
  primary: "#16A34A",
  primaryHover: "#15803D",
  primaryDark: "#14532D",
  primaryLight: "#DCFCE7",
  accent: "#4ADE80",
  background: "#FFFFFF",
  backgroundSecondary: "#F8FAFC",
  text: "#111827",
  border: "#E5E7EB",
  success: "#16A34A",
  danger: "#DC2626",
  dangerHover: "#B91C1C",
  dangerLight: "#FEF2F2",
} as const;

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  6: 24,
  8: 32,
  12: 48,
  16: 64,
} as const;

export const typography = {
  fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
  weights: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

export const radii = {
  card: "1rem",
  button: "0.75rem",
  input: "0.75rem",
  badge: "9999px",
} as const;

export const iconSize = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
} as const;

/** Shared Tailwind class fragments for consistent focus rings */
export const focusRing =
  "focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-400/20";

export const inputClasses = `sm-input ${focusRing}`;

export const cardClasses =
  "sm-card p-4 sm:p-6";
