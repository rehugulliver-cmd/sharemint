import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { SITE_NAME } from "@/lib/branding";

export const metadata: Metadata = {
  title: "Login",
  description: `Sign in to your ${SITE_NAME} account.`,
};

export default function LoginPage() {
  return (
    <main className="bg-white">
      <AuthShell>
        <Suspense fallback={<p className="text-sm text-slate-500">Loading...</p>}>
          <LoginForm />
        </Suspense>
      </AuthShell>
    </main>
  );
}
