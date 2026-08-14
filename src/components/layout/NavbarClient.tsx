"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { UserMenu } from "@/components/account/UserMenu";
import { DASHBOARD_PATH } from "@/lib/routes";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Browse", href: "/browse" },
  { label: "Creators", href: "/#how-it-works" },
  { label: "Affiliates", href: "/#benefits" },
  { label: "Pricing", href: "/#pricing" },
];

type NavbarClientProps = {
  user: { email: string; displayName: string } | null;
};

export function NavbarClient({ user }: NavbarClientProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-brand-100/80 bg-white/90 shadow-[var(--shadow-nav)] backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-brand-600"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Button variant="ghost" size="sm" href={DASHBOARD_PATH}>
                My Dashboard
              </Button>
              <UserMenu displayName={user.displayName} email={user.email} />
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" href="/login">
                Login
              </Button>
              <Button size="sm" href="/signup">
                Sign Up
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 md:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      <div
        className={cn(
          "overflow-hidden border-t border-slate-100 bg-white transition-all duration-300 md:hidden",
          mobileOpen ? "max-h-[28rem] opacity-100" : "max-h-0 opacity-0",
        )}
      >
        <div className="flex flex-col gap-1 px-4 py-4">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-brand-600"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-4">
            {user ? (
              <>
                <p className="px-1 text-sm font-medium text-slate-900">
                  {user.displayName}
                </p>
                <p className="px-1 text-xs text-slate-500">{user.email}</p>
                <Button
                  size="sm"
                  className="w-full"
                  href={DASHBOARD_PATH}
                >
                  My Dashboard
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" className="w-full" href="/login">
                  Login
                </Button>
                <Button size="sm" className="w-full" href="/signup">
                  Sign Up
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
