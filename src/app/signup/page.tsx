import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Sign Up — GuideMarket",
  description: "Create your GuideMarket account.",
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
