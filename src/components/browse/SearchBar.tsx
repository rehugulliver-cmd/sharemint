"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  className?: string;
};

export function SearchBar({ value, onChange, id, className }: SearchBarProps) {
  return (
    <div className={cn("relative w-full max-w-2xl", className)}>
      <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search guides, topics or creators..."
        className="h-14 w-full rounded-2xl border border-brand-100 bg-white pl-14 pr-5 text-base text-slate-900 shadow-[var(--shadow-card)] transition-all duration-200 placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
      />
    </div>
  );
}
