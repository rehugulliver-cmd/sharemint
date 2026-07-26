import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The page you are looking for could not be found on ShareMint.",
};

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
        404
      </p>
      <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-4 max-w-md text-slate-600">
        The page you&apos;re looking for doesn&apos;t exist or may have been
        moved.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button href="/" size="lg">
          Back to Home
        </Button>
        <Button href="/browse" variant="secondary" size="lg">
          Browse Guides
        </Button>
      </div>
      <p className="mt-6 text-sm text-slate-500">
        Looking for a guide? Try{" "}
        <Link
          href="/guides/complete-ai-business-toolkit"
          className="font-medium text-brand-600 hover:text-brand-500"
        >
          The Complete AI Business Toolkit
        </Link>
      </p>
    </main>
  );
}
