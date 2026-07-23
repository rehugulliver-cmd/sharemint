import { BookOpen, Sparkles } from "lucide-react";

type AuthShellProps = {
  children: React.ReactNode;
};

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -right-20 bottom-20 h-96 w-96 rounded-full bg-purple-400/20 blur-3xl" />
        </div>

        <div className="relative flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white">GuideMarket</span>
        </div>

        <div className="relative">
          <div className="mb-8 flex h-48 items-center justify-center rounded-3xl bg-white/10 backdrop-blur-sm ring-1 ring-white/20">
            <div className="text-center">
              <Sparkles className="mx-auto h-12 w-12 text-indigo-200" />
              <p className="mt-4 text-sm font-medium text-indigo-100">
                Illustration Placeholder
              </p>
              <p className="mt-1 text-xs text-indigo-200/80">
                Premium digital guides marketplace
              </p>
            </div>
          </div>
          <h2 className="text-3xl font-bold leading-tight text-white">
            Turn knowledge into income
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-indigo-100">
            Join thousands of creators, affiliates, and learners on the
            premium marketplace for digital guides.
          </p>
        </div>

        <p className="relative text-sm text-indigo-200/70">
          Trusted by 2,500+ creators worldwide
        </p>
      </div>

      <div className="flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
