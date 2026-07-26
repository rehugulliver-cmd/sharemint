import { Sparkles } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { SITE_NAME } from "@/lib/branding";

type AuthShellProps = {
  children: React.ReactNode;
};

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -right-20 bottom-20 h-96 w-96 rounded-full bg-brand-400/20 blur-3xl" />
          <div className="absolute bottom-1/3 left-1/4 h-40 w-40 rounded-full bg-brand-300/10 blur-2xl" />
        </div>

        <Logo variant="light" showLink={false} />

        <div className="relative">
          <div className="relative mb-8 flex h-48 items-center justify-center overflow-hidden rounded-3xl bg-white/10 backdrop-blur-sm ring-1 ring-white/20">
            <svg
              className="absolute inset-0 h-full w-full opacity-30"
              viewBox="0 0 400 200"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="80" cy="100" r="60" fill="#4ADE80" fillOpacity="0.35" />
              <circle cx="200" cy="80" r="45" fill="#86EFAC" fillOpacity="0.25" />
              <circle cx="320" cy="120" r="55" fill="#16A34A" fillOpacity="0.3" />
              <path
                d="M120 140h160M160 100l40 40-40 40"
                stroke="#DCFCE7"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.8"
              />
            </svg>
            <div className="relative text-center">
              <Sparkles className="mx-auto h-12 w-12 text-brand-200" />
              <p className="mt-4 text-sm font-medium text-brand-100">
                Illustration Placeholder
              </p>
              <p className="mt-1 text-xs text-brand-200/80">
                {SITE_NAME} — premium digital guides marketplace
              </p>
            </div>
          </div>
          <h2 className="text-3xl font-bold leading-tight text-white">
            Turn knowledge into income
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-brand-100">
            Join thousands of creators, affiliates, and learners on {SITE_NAME},
            the premium marketplace for digital guides.
          </p>
        </div>

        <p className="relative text-sm text-brand-200/70">
          Trusted by 2,500+ creators worldwide
        </p>
      </div>

      <div className="flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
