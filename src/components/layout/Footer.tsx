import Link from "next/link";
import { Twitter, Linkedin, Github } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ComingSoonLink } from "@/components/ui/ComingSoonLink";
import { SITE_NAME } from "@/lib/branding";

const footerLinks: Record<string, { label: string; href?: string }[]> = {
  Product: [
    { label: "Browse Guides", href: "/browse" },
    { label: "For Creators", href: "/signup" },
    { label: "Affiliates" },
    { label: "Pricing", href: "/#pricing" },
  ],
  Company: [
    { label: "About" },
    { label: "Blog" },
    { label: "Careers" },
    { label: "Contact" },
  ],
  Legal: [
    { label: "Privacy Policy" },
    { label: "Terms of Service" },
    { label: "Cookie Policy" },
  ],
};

const socialLinks = [
  { icon: Twitter, label: "Twitter" },
  { icon: Linkedin, label: "LinkedIn" },
  { icon: Github, label: "GitHub" },
];

export function Footer() {
  return (
    <footer className="border-t border-brand-900/20 bg-brand-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo variant="footer" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              {SITE_NAME} is the premium marketplace for digital guides. Turn
              your expertise into income, or discover guides from top creators
              worldwide.
            </p>
            <div className="mt-6 flex gap-3">
              {socialLinks.map(({ icon: Icon, label }) => (
                <ComingSoonLink
                  key={label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-900/60 text-slate-400 transition-all duration-200 hover:bg-brand-600 hover:text-white hover:shadow-md hover:shadow-brand-600/25"
                  aria-label={label}
                >
                  <Icon className="h-4 w-4" />
                </ComingSoonLink>
              ))}
            </div>
          </div>

          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                {category}
              </h3>
              <ul className="mt-4 space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.href ? (
                      <Link
                        href={link.href}
                        className="text-sm text-slate-400 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <ComingSoonLink className="text-sm text-slate-400 transition-colors hover:text-white">
                        {link.label}
                      </ComingSoonLink>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-brand-900/50 pt-8 sm:flex-row">
          <p className="text-sm text-slate-500">
            &copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
          </p>
          <p className="text-sm text-slate-500">
            Built for creators, affiliates, and learners.
          </p>
        </div>
      </div>
    </footer>
  );
}
