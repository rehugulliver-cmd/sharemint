import type { Metadata } from "next";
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
        <LoginForm />
      </AuthShell>
    </main>
  );
}
