import { BookOpen, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { SITE_NAME } from "@/lib/branding";

type AuthShellProps = {
  children: React.ReactNode;
};

const trustPoints = [
  { icon: ShieldCheck, label: "Secure checkout" },
  { icon: Users, label: "Creator community" },
  { icon: BookOpen, label: "Premium guides" },
];

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -right-20 bottom-20 h-96 w-96 rounded-full bg-brand-400/20 blur-3xl" />
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, rgb(255 255 255 / 0.15) 1px, transparent 0)",
              backgroundSize: "28px 28px",
            }}
          />
        </div>

        <Logo variant="light" showLink={false} />

        <div className="relative">
          <div className="relative mb-8 overflow-hidden rounded-3xl bg-white/10 p-8 backdrop-blur-sm ring-1 ring-white/20">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20">
                <Sparkles className="h-7 w-7 text-brand-100" />
              </div>
              <div>
                <p className="text-lg font-semibold text-white">
                  Join the creator economy
                </p>
                <p className="mt-2 text-sm leading-relaxed text-brand-100/90">
                  Sell guides, grow your audience, and earn from your expertise
                  on a marketplace built for knowledge creators.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {trustPoints.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center rounded-xl bg-white/10 px-3 py-4 text-center ring-1 ring-white/10"
                >
                  <Icon className="h-5 w-5 text-brand-200" />
                  <span className="mt-2 text-xs font-medium text-brand-50">
                    {label}
                  </span>
                </div>
              ))}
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

      <div className="flex items-center justify-center bg-background-secondary px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
