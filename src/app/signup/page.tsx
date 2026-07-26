import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/SignupForm";

import { SITE_NAME } from "@/lib/branding";

export const metadata: Metadata = {
  title: "Sign Up",
  description: `Create your ${SITE_NAME} account.`,
};

export default function SignupPage() {
  return (
    <main className="bg-white">
      <AuthShell>
        <SignupForm />
      </AuthShell>
    </main>
  );
}
